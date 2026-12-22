/* What a prize is: a name, an optional price and a picture.
   In the setup list a prize is stored as one line, "Name | $price". Lines pasted from Excel work too
   ("1st <tab> iPhone 18 Pro <tab> $ 1,899.00"). Cash is a prize whose price is the prize. */
(() => {
  /* Pictures that come with the site, matched on the prize name. First match wins; the host's own photo beats them all. */
  const ART = [
    [/iphone\s*18\s*pro(?!\s*max)/i, 'iphone-18-pro.jpg'],
    [/vacuum|vaccum|vaccuum/i, 'dyson-vacuum.jpg'],
    [/airwrap/i, 'dyson-airwrap.jpg'],
    [/apple\s*watch.*42/i, 'apple-watch-42.jpg'],
    [/apple\s*watch/i, 'apple-watch-46.jpg'],
    [/airpods\s*pro/i, 'airpods-pro-3.jpg'],
    [/sony.*(headphone|xm)|headphones/i, 'sony-headphones.jpg'],
    [/\bcash\b|ang\s*(bao|pow)|voucher/i, 'cash.svg']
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

  function art(title) { const hit = ART.find(([re]) => re.test(title || '')); return 'prizes/' + (hit ? hit[1] : 'gift.svg'); }
  function own(title) {
    try { return (XMAS.store.getPrizePhotos() || {})[String(title || '').trim().toLowerCase()] || null; } catch (e) { return null; }
  }
  const img = (p) => { const t = (p && (p.title || p.name || p.prize)) || ''; return own(t) || art(t); };

  /* The lit tile a product sits in. */
  function tile(p, cls = '') {
    const f = document.createElement('figure');
    f.className = 'ptile ' + cls;
    const i = document.createElement('img');
    i.alt = ''; i.draggable = false; i.src = img(p);
    if (own(p.title || p.name)) f.classList.add('own');
    f.append(i);
    return f;
  }

  XMAS.prize = { parse, join, money, fmt, art, own, img, tile, isHeading };
  ART.map((a) => a[1]).concat('gift.svg').forEach((f) => { const i = new Image(); i.src = 'prizes/' + f; });   // ready before the first reveal
})();
