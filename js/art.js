/* Pictures rendered in Blender (art/). Loaded up front so nothing pops in half way through the show. */
(() => {
  const load = (n) => { const i = new Image(); i.decoding = 'async'; i.src = `art/${n}.webp`; return i; };
  const img = {};
  ['star', 'sleigh', 'bauble-red', 'bauble-green', 'bauble-blue', 'bauble-purple', 'box-red-body', 'box-red-lid', 'box-gold-body', 'box-gold-lid', 'gift-red', 'gift-gold', 'gift-green'].forEach((n) => { img[n] = load(n); });
  const BAUBLE = { '#c8102e': 'bauble-red', '#0e9a62': 'bauble-green', '#1d5fd6': 'bauble-blue', '#8b3fd9': 'bauble-purple' };
  XMAS.art = {
    img,
    ready: (n) => Boolean(img[n] && img[n].complete && img[n].naturalWidth),
    bauble: (color) => BAUBLE[color] || 'bauble-red'
  };
})();
