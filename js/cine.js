/* The big scenes for the top three prizes, all played live in 3D (js/stage3d.js and the toys in models/):
   marbles for the 3rd, a runaway train for the 2nd, Santa for the 1st.
   The winner is already drawn before a scene starts. The scene only reveals it, and the order the others drop out is shuffled. */
(() => {
  const webgl = (() => { try { return Boolean(document.createElement('canvas').getContext('webgl2')); } catch (e) { return false; } })();
  const FILES = { marble: () => import('./marble.js?v=2027o'), train: () => import('./rail.js?v=2027o'), santa: () => import('./santa.js?v=2027o') };
  const ready = {};
  const load = async (kind) => { if (!webgl || ready[kind]) return; try { const m = await FILES[kind](); await m.load(); ready[kind] = m; } catch (e) { console.warn('scene', kind, e); } };
  const all = (fade) => Object.values(ready).forEach((m) => m.stop(fade));
  Object.keys(FILES).forEach(load);

  XMAS.cine = {
    /* Is there a scene for this, and is everything it needs here? */
    can: (kind, n) => Boolean(ready[kind]) && !XMAS.reduceMQ.matches && n === 4,
    /* o: { names, winner, label, prize, status(n, text), sp(type, data) }. Resolves true when the winner is out,
       false if the draw was left half way. */
    async play(kind, o) {
      const order = XMAS.random.shuffle(o.names.filter((n) => n !== o.winner));   // who drops out, and when
      XMAS.audio.carols.duck(0);                                  // the scenes have their own music
      try { return await ready[kind].play({ ...o, order }); } catch (e) { console.error(e); all(); return true; }   // the winner stands; go straight to the card
    },
    /* For the "Watch a scene" buttons: wait until the scene can play. */
    async prepare(kind) { load(kind); for (let i = 0; i < 240 && !ready[kind]; i++) await new Promise((r) => setTimeout(r, 250)); return Boolean(ready[kind]); },
    /* Fade away over the winner's card. */
    outro() { all(1.5); },
    stop() { all(); XMAS.audio.stopHeartbeat(); }
  };
})();
