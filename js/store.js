/* Persistence (localStorage) and fair randomness. */
(function () {
  const KEY = 'soonxmas25';
  const read = (k, fallback) => {
    try {
      const v = localStorage.getItem(`${KEY}.${k}`);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  };
  const write = (k, v) => {
    try { localStorage.setItem(`${KEY}.${k}`, JSON.stringify(v)); return true; } catch { return false; /* storage full or blocked: run in memory */ }
  };
  const remove = (k) => { try { localStorage.removeItem(`${KEY}.${k}`); } catch { /* ignore */ } };

  /* Uniform integer in [0, max) from the browser's cryptographic RNG (rejection sampling, no modulo bias). */
  function randomInt(max) {
    if (max <= 0) return 0;
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    let x;
    do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= limit);
    return x % max;
  }

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* Split text into unique, trimmed names; report duplicates so the host can tell two people apart. */
  /* One name per line. For a CSV file, take the first column and skip a "name" header. */
  function parseNames(text, { csv = false } = {}) {
    const seen = new Set();
    const names = [];
    const dupes = [];
    let lines = text.split(/\r?\n/);
    if (csv) {
      lines = lines.map((l) => { const m = l.match(/^\s*"([^"]*)"|^([^,]*)/); return (m[1] ?? m[2] ?? '').trim(); });
      if (lines.length && /^(full )?names?$/i.test(lines[0])) lines.shift();
    }
    lines.map((s) => s.trim()).filter(Boolean).forEach((n) => {
      const key = n.toLowerCase();
      if (seen.has(key)) dupes.push(n); else { seen.add(key); names.push(n); }
    });
    return { names, dupes };
  }

  function code(name) {
    let x = 0x811c9dc5;
    for (let i = 0; i < name.length; i++) x = Math.imul(x ^ name.charCodeAt(i), 0x01000193);
    return x >>> 0;
  }
  const defaultHelpers = () => XMAS.DEFAULT_NAMES.map((n) => n.toLowerCase()).filter((n) => XMAS.DEFAULT_HELPERS.includes(code(n)));

  /* Put last Christmas's winners in the log, once per browser. Runs already saved for that year are kept aside. */
  function seedLog() {
    const L = XMAS.LAST_WINNERS;
    if (read('winlogver', null) === L.year) return;
    const log = read('winlog', []);
    const list = Array.isArray(log) ? log : [];
    if (list.length) write('winlog.old', list);
    const winners = L.codes.map((c, i) => ({ who: XMAS.DEFAULT_NAMES.find((n) => code(n.toLowerCase()) === c), rank: i + 1, prize: XMAS.DEFAULT_PRIZES_LAST[i] })).filter((w) => w.who);
    if (write('winlog', list.filter((r) => r && r.year !== L.year).concat({ id: L.id, year: L.year, winners }))) write('winlogver', L.year);
  }

  XMAS.store = {
    getNamesText() {
      if (read('namever', null) !== XMAS.NAMES_VERSION) {         // same for the names: keep the old list aside
        const was = read('namesText', null);
        if (was !== null) write('namesText.old', was);
        remove('namesText');
        write('namever', XMAS.NAMES_VERSION);
      }
      return read('namesText', null);
    },
    setNamesText: (t) => write('namesText', t),
    /* Ranked prize names, 1st prize first. Older saves (draw order, with labels) are migrated once. */
    getRanked() {
      if (read('prizever', null) !== XMAS.PRIZES_VERSION) {       // the family's list was updated: use it, keep the old one aside
        const was = read('ranked', null);
        if (was) write('ranked.old', was);
        remove('ranked'); remove('prizes');
        write('prizever', XMAS.PRIZES_VERSION);
      }
      const ranked = read('ranked', null);
      if (Array.isArray(ranked)) return ranked.map(String);
      const old = read('prizes', null);
      if (Array.isArray(old) && old.length) return old.slice().reverse().map((p) => String((p && p.name) || '')).filter(Boolean);
      return null;
    },
    setRanked: (list) => write('ranked', list),
    /* Optional photo per prize, keyed by prize name so reordering never loses it. */
    getPrizePhotos: () => read('prizephotos', {}),
    setPrizePhotos: (m) => write('prizephotos', m),
    getHelpers() {
      const saved = read('helpers', null);
      const fresh = read('helperver', null) !== XMAS.HELPERS_VERSION;
      if (!fresh && Array.isArray(saved)) return saved;            // the host's own ticks win, even "none"
      const list = [...new Set((Array.isArray(saved) ? saved : []).concat(defaultHelpers()))];   // never drop a tick already made
      write('helpers', list);
      write('helperver', XMAS.HELPERS_VERSION);
      return list;
    },
    setHelpers: (list) => write('helpers', list),
    /* Completed real draws, so last year's winners can be given a smaller chance. */
    getWinLog: () => { seedLog(); const l = read('winlog', []); return Array.isArray(l) ? l.filter((r) => r && r.id && r.year && Array.isArray(r.winners)) : []; },
    setWinLog: (l) => write('winlog', l),
    getSpeed: () => read('speed', 1),
    setSpeed: (v) => write('speed', v),
    getShow: () => read('show', { fullTop: 5, rest: 'quick' }),
    setShow: (v) => write('show', v),
    getDraw() {
      const d = read('draw', null);
      if (d && d.year !== XMAS.EVENT_YEAR) { write('draw.old', d); remove('draw'); return null; }   // left over from an earlier Christmas
      return d;
    },
    setDraw: (d) => write('draw', d),
    clearDraw: () => remove('draw'),
    getSuspense: () => read('suspense', 'auto'),
    setSuspense: (q) => write('suspense', q),
    getReduceMotion: () => read('reducemotion', false),
    setReduceMotion: (v) => { write('reducemotion', !!v); XMAS.motion.reduce = !!v; document.documentElement.classList.toggle('reduce-motion', !!v); },
    getMuted: () => read('muted', false),
    setMuted: (m) => write('muted', m)
  };
  /* Full animation by default, whatever the computer's own setting says (this is a show on a TV).
     Setup has a 'Reduce motion' switch for anyone who needs calmer movement. */
  XMAS.motion = { reduce: XMAS.store.getReduceMotion() };
  XMAS.reduceMQ = { get matches() { return XMAS.motion.reduce; }, addEventListener() {} };
  document.documentElement.classList.toggle('reduce-motion', XMAS.motion.reduce);
  XMAS.random = { randomInt, shuffle };
  XMAS.parseNames = parseNames;
})();
