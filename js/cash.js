/* A picture of real notes that adds up to the amount: $300 is three $100 notes, $888 is eight $100s, a $50, three $10s and
   four $2s. Works for any whole-dollar amount. Shared by the TV and the phones. */
(() => {
  window.XMAS = window.XMAS || {};
  const SMALL = { 0: [], 2: [2], 4: [2, 2], 5: [5], 6: [2, 2, 2], 7: [5, 2], 8: [2, 2, 2, 2], 9: [5, 2, 2], 11: [5, 2, 2, 2], 13: [5, 2, 2, 2, 2] };
  function notes(value) {
    let v = Math.max(0, Math.min(2500, Math.floor(value)));      // beyond that it is simply a big pile
    let r = v % 10;
    if ((r === 1 || r === 3) && v > 10) r += 10;                  // there is no $1 note
    const out = [];
    v -= r;
    [100, 50, 10].forEach((n) => { while (v >= n) { out.push(n); v -= n; } });
    return out.concat(SMALL[r] || []);
  }
  /* Same notes go in one cascade of up to five; cascades share the tile in a grid. */
  function piles(list) {
    const out = [];
    list.forEach((n) => { const p = out[out.length - 1]; if (p && p[0] === n && p.length < 5) p.push(n); else out.push([n]); });
    return out;
  }
  function picture(value) {
    const box = document.createElement('div');
    box.className = 'cash';
    const ps = piles(notes(value));
    if (!ps.length) ps.push([100, 100, 100]);
    const cols = ps.length < 3 ? 1 : ps.length < 7 ? 2 : 3, rows = Math.ceil(ps.length / cols);
    const cw = 94 / cols, ch = 92 / rows;                          // cell size, in % of the tile
    ps.forEach((p, i) => {
      const row = Math.floor(i / cols), inRow = Math.min(cols, ps.length - row * cols);
      const cx = 50 + (i % cols - (inRow - 1) / 2) * cw, cy = 50 + (row - (rows - 1) / 2) * ch;
      const extra = p.length - 1;
      let w = Math.min(cw * 0.95, ch / 0.55);
      let step = extra ? Math.min(w * 0.26, (ch * 0.96 - w * 0.48) / extra) : 0;
      if (extra && step < w * 0.07) { w = ch * 0.96 / (0.48 + 0.07 * extra); step = w * 0.07; }
      const slide = extra ? Math.min(w * 0.035, (cw - w) / extra) : 0;
      p.forEach((n, k) => {
        const img = document.createElement('img');
        img.src = `prizes/note-${n}.jpg`; img.alt = ''; img.draggable = false;
        img.style.width = w + '%';
        img.style.left = cx + (k - extra / 2) * slide + '%';
        img.style.top = cy + (k - extra / 2) * step + '%';
        img.style.transform = `translate(-50%, -50%) rotate(${extra ? (k - extra / 2) * -1.6 : i % 2 ? 2 : -2}deg)`;
        box.append(img);
      });
    });
    return box;
  }
  XMAS.cash = { notes, picture };
})();
