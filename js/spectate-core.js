/* The shared picture of the draw. The TV builds it from events and sends them; phones apply the same events
   (or take a full snapshot when they join late), so both always agree. Names only: nothing is ever stored. */
(() => {
  const blank = () => ({
    seq: 0, on: false, screen: 'wait', rehearsal: false, prize: null, round: null, lines: null,
    roster: [], alive: [], num: null, text: '', mode: 'lights', baubles: [], lit: null, win: null, winners: []
  });

  function apply(S, type, d) {
    d = d || {};
    switch (type) {
      case 'round':
        Object.assign(S, { screen: 'live', rehearsal: !!d.rehearsal, prize: d.prize || null, round: d.round || null, lines: d.lines || null,
          roster: (d.names || []).slice(), alive: (d.names || []).slice(), on: false, num: null, text: '', mode: 'lights', baubles: [], lit: null, win: null });
        break;
      case 'pool': S.on = true; S.roster = d.names.slice(); S.alive = d.names.slice(); S.mode = 'lights'; S.baubles = []; S.win = null; S.lit = null; break;
      case 'status': S.num = d.num; S.text = d.text || ''; break;
      case 'cut': S.alive = d.keep.slice(); break;
      case 'baubles': S.mode = 'baubles'; S.lit = null; S.baubles = d.names.map((name) => ({ name, level: 0, gone: false })); break;
      case 'hit': { const b = S.baubles.find((x) => x.name === d.name); if (b) b.level = Math.max(b.level, d.level); break; }
      case 'burst': { const b = S.baubles.find((x) => x.name === d.name); if (b) { b.gone = true; b.level = 5; } break; }
      case 'lit': S.lit = d.name || null; break;
      case 'dark': S.mode = 'dark'; S.lit = null; break;
      case 'ember': S.mode = 'ember'; break;
      case 'win': S.mode = 'win'; S.win = d; break;
      case 'winners': S.winners = d.list || []; break;
      case 'screen': S.screen = d.screen; if (d.screen !== 'live') { S.mode = 'lights'; } break;
      case 'idle': Object.assign(S, blank(), { winners: S.winners, sid: S.sid, seq: S.seq, screen: 'wait', text: d.text || '' }); break;
      default: break;
    }
    return S;
  }

  window.XMAS = window.XMAS || {};
  XMAS.spec = { blank, apply };
})();
