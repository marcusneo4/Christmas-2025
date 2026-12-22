/* What a prize is: a name, an optional price and a picture.
   In the setup list a prize is stored as one line, "Name | $price". Lines pasted from Excel work too
   ("1st <tab> iPhone 18 Pro <tab> $ 1,899.00"). Cash is a prize whose price is the prize. */
(() => {
  /* Pictures that come with the site, for the prizes on the family's list. Cash shows real notes adding up to the amount (js/cash.js).
     Anything else, such as a prize added on the night, is a present until the host uploads a photo, which beats them all. */
  const ART = [
    [/iphone\s*18\s*pro(?!\s*max)/i, 'iphone-18-pro.jpg'],
    [/dyson.*(vacuum|vaccum|vaccuum)/i, 'dyson-vacuum.jpg'],
    [/dyson\s*airwrap/i, 'dyson-airwrap.jpg'],
    [/apple\s*watch\s*series\s*12.*42/i, 'apple-watch-42.jpg'],
    [/apple\s*watch\s*series\s*12/i, 'apple-watch-46.jpg'],
    [/airpods\s*pro\s*3/i, 'airpods-pro-3.jpg'],
    [/sony.*(headphone|wh-1000xm5)/i, 'sony-headphones.jpg']
  ];

  function money(text) {
    const m = String(text || '').replace(/[,\s]/g, '').match(/\d+(\.\d+)?/);
    return m ? Number(m[0]) : 0;
  }
  function fmt(v) { return '$' + v.toLocaleString('en-US', v % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}); }

  function parse(line) {
    let name = String(line || '').trim(), value = 0;
    if (name.includes('\t')) {
      const cells = name.split('\t').map((c) => c.trim()).filter((c) => c && c !== '$');
      if (cells.length > 1 && /^\d+(st|nd|rd|th)?$/i.test(cells[0])) cells.shift();
      if (cells.length > 1 && /^\$?\s*[\d,]+(\.\d+)?$/.test(cells[cells.length - 1])) value = money(cells.pop());
      name = cells.join(' ').replace(/\$$/, '').trim();
    } else if (name.includes('|')) {
      const at = name.lastIndexOf('|');
      value = money(name.slice(at + 1));
      name = name.slice(0, at).trim();
    } else if (/^\$\s*[\d,]+(\.\d+)?$/.test(name)) { value = money(name); name = 'Cash'; }
    const price = value ? fmt(value) : '';
    const cash = /^cash$/i.test(name);
    return { title: name, value, price, name: cash && price ? `${price} cash` : name };   // `name` is the short one-line form
  }
  function join(title, price) {
    const v = money(price), t = String(title || '').replace(/[|\t]/g, ' ').trimStart();
    return v ? `${t} | ${fmt(v)}` : t;
  }
  /* Excel paste: skip a "Prize / Item / Cost" heading row. */
  const isHeading = (line) => /^\s*(prize|rank|no\.?)\s*\t/i.test(line);

  const isCash = (title) => /\bcash\b|ang\s*(bao|pow)/i.test(title || '');
  function art(title) { if (isCash(title)) return 'cash'; const hit = ART.find(([re]) => re.test(title || '')); return 'prizes/' + (hit ? hit[1] : 'gift.svg'); }
  function own(title) {
    try { return (XMAS.store.getPrizePhotos() || {})[String(title || '').trim().toLowerCase()] || null; } catch (e) { return null; }
  }
  const img = (p) => { const t = (p && (p.title || p.name || p.prize)) || ''; return own(t) || art(t); };

  /* The lit tile a product sits in. */
  function tile(p, cls = '') {
    const f = document.createElement('figure');
    f.className = 'ptile ' + cls;
    if (img(p) === 'cash') { f.append(XMAS.cash.picture(p.value || money(p.price))); return f; }
    const i = document.createElement('img');
    i.alt = ''; i.draggable = false; i.src = img(p);
    if (own(p.title || p.name)) f.classList.add('own');
    f.append(i);
    return f;
  }

  XMAS.prize = { isCash, parse, join, money, fmt, art, own, img, tile, isHeading };
  ART.map((a) => a[1]).concat('gift.svg', [100, 50, 10, 5, 2].map((n) => `note-${n}.jpg`)).forEach((f) => { const i = new Image(); i.src = 'prizes/' + f; });   // ready before the first reveal
})();
