/* Plays a pre-rendered Blender film (film/<name>.mp4) with tonight's names in it.
   The signs in the film are blank. film/<name>.json holds the real camera for every frame, so the names are painted
   onto the signs in true perspective and the snow falls in the same 3D space. The film always runs at normal speed. */
(() => {
  const FILMS = {
    globe: {
      // where the four signs hang, and in which order their lanterns go out (the last one in `lit` wins)
      signs: [[-1.30, -0.42], [-0.43, -0.12], [0.43, -0.12], [1.30, -0.42]], signZ: -0.36, w: 0.70, h: 0.21,
      out: [[3, 632], [0, 822], [1, 1078]], lit: 2,
      visits: [[0, 262], [1, 326], [2, 402], [3, 478]], final: 940, dark: 1064, home: 1112,
      storms: [[560, 628, 700], [770, 818, 880]]
    }
  };
  const FPS = 24;
  const cache = {};
  const supported = (() => { try { return Boolean(document.createElement('canvas').getContext('webgl2')); } catch (e) { return false; } })();

  /* Fetch the whole film early, so nothing buffers in the middle of the show. */
  function load(name) {
    if (cache[name] || !supported) return;
    const c = cache[name] = { ready: false };
    Promise.all([
      fetch(`film/${name}.mp4`).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }),
      fetch(`film/${name}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    ]).then(([blob, track]) => { c.url = URL.createObjectURL(blob); c.frames = track.frames; c.ready = true; })
      .catch(() => { delete cache[name]; });                       // e.g. opened from a folder: the older finale plays instead
  }

  const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const gust = (F, f) => F.storms.reduce((m, [a, p, b]) => Math.max(m, f < p ? smooth((f - a) / (p - a)) : 1 - smooth((f - p - 8) / (b - p - 8))), 0);

  const VS = {
    quad: `#version 300 es
      in vec2 p; out vec2 uv; uniform float mirror;
      void main() { uv = vec2(mirror > .5 ? .5 - p.x * .5 : .5 + p.x * .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`,
    sign: `#version 300 es
      in vec2 p; out vec2 uv; uniform float mirror, k; uniform vec4 cam[3]; uniform vec3 at; uniform vec2 size;
      void main() {
        float r = -at.x * .13;                                   // each sign is turned a little towards the middle
        vec4 w = vec4(at.x + p.x * size.x * cos(r) + .021 * sin(r), at.y + p.x * size.x * sin(r) - .021 * cos(r), at.z + p.y * size.y, 1.);
        vec3 c = vec3(dot(cam[0], w), dot(cam[1], w), dot(cam[2], w));
        float s = mirror > .5 ? -1. : 1.;
        uv = vec2(.5 + s * p.x * .5, .5 - p.y * .5);
        gl_Position = vec4(s * c.x * k / 960., c.y * k / 540., 0., -c.z);
      }`,
    snow: `#version 300 es
      in vec4 seed; out float a; uniform float mirror, k, t, fall, spin, storm, focus, lens; uniform vec4 cam[3];
      void main() {
        float r = 2.85 * sqrt(seed.x), size = .003 + .0065 * seed.w * seed.w * seed.w;
        float ang = seed.y * 6.2832 + spin * (1.5 - .45 * r / 2.85) * (.8 + .4 * seed.w);
        float H = 3.6, z = -1.08 + mod(seed.z * H - fall * (.7 + .6 * seed.w) + storm * .25 * sin(ang * 3. + seed.z * 20.), H);
        vec3 w = vec3(r * cos(ang), r * sin(ang), z);
        w.xy += (.05 + .22 * storm) * vec2(sin(t * (.5 + seed.w) + seed.z * 40.), cos(t * (.4 + seed.x) + seed.y * 40.));
        vec3 c = vec3(dot(cam[0], vec4(w, 1.)), dot(cam[1], vec4(w, 1.)), dot(cam[2], vec4(w, 1.)));
        float d = -c.z, sharp = 2. * size * k / d, blur = lens * abs(d - focus) / max(d, .05);
        float px = max(1.4, sqrt(sharp * sharp + blur * blur));
        float on = step(fract(seed.x * 91.7 + seed.y * 13.3), mix(.085, 1., storm));
        a = on * smoothstep(.25, .6, d) * step(length(w), 2.9) * clamp(sharp * sharp / (px * px) * 1.5, .035, .95);
        gl_PointSize = min(px * 2.3, 260.);
        gl_Position = vec4((mirror > .5 ? -1. : 1.) * c.x * k / 960., c.y * k / 540., 0., d);
        if (d < .1) { a = 0.; gl_Position = vec4(3., 3., 0., 1.); }
      }`
  };
  const FS = {
    quad: `#version 300 es
      precision mediump float; in vec2 uv; out vec4 o; uniform sampler2D tex; uniform float fade;
      void main() { o = vec4(texture(tex, uv).rgb * fade, 1.); }`,
    sign: `#version 300 es
      precision mediump float; in vec2 uv; out vec4 o; uniform sampler2D tex; uniform float lod;
      void main() { o = vec4(textureLod(tex, uv, lod).rgb, 1.); }`,                    // multiplied over the board: ink, lit by the lantern
    snow: `#version 300 es
      precision mediump float; in float a; out vec4 o; uniform float dim;
      void main() { float d = length(gl_PointCoord - .5) * 2.; o = vec4(vec3(.86, .91, 1.) * dim, 1.) * a * exp(-d * d * 3.2) * smoothstep(1., .8, d); }`,
    haze: `#version 300 es
      precision mediump float; in vec2 uv; out vec4 o; uniform float amt, t;
      float n(vec2 p) { return sin(p.x * 3.1 + t * 2.3 + sin(p.y * 4.3 - t * 1.7)) * sin(p.y * 2.7 - t * 1.9 + sin(p.x * 3.7 + t)); }
      void main() { float a = clamp(amt * (1. + .16 * n(uv * 1.6) + .08 * n(uv * 4.1)), 0., 1.); o = vec4(vec3(.47, .53, .63) * (.97 + .05 * n(uv * 2.3 + 4.)), 1.) * a; }`
  };

  function program(gl, vs, fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, text]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, text); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); }
    return { p, u, a: (n) => gl.getAttribLocation(p, n) };
  }

  /* A name painted on white: multiplying it over the picture leaves only the ink. */
  function lettering(gl, name) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 308;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    let size = 250;
    const font = () => `900 ${size}px "Big Shoulders", "Arial Narrow", sans-serif`;
    g.font = font();
    while (g.measureText(name).width > 960 && size > 60) { size -= 4; g.font = font(); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#2a1206';
    const m = g.measureText(name);
    g.fillText(name, 512, 154 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  }

  let cur = null;

  function play(name, o) {
    stop();
    const F = FILMS[name], C = cache[name];
    const root = document.createElement('div');
    root.className = 'film';
    root.innerHTML = '<canvas width="1920" height="1080"></canvas><div class="film-title"><small></small><b></b></div>';
    root.querySelector('small').textContent = o.label || '';
    root.querySelector('b').textContent = o.prize || '';
    document.getElementById('stage').append(root);
    const canvas = root.querySelector('canvas');
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
    const video = document.createElement('video');
    video.src = C.url; video.playsInline = true; video.preload = 'auto'; video.muted = XMAS.audio.isMuted();

    // half the time the film is mirrored, so nobody can learn which lantern wins
    const mirror = o.mirror === undefined ? XMAS.random.randomInt(2) : o.mirror;
    const who = [];
    who[F.lit] = o.winner;
    F.out.forEach(([sign], i) => { who[sign] = o.order[i]; });

    const P = { quad: program(gl, VS.quad, FS.quad), sign: program(gl, VS.sign, FS.sign), snow: program(gl, VS.snow, FS.snow), haze: program(gl, VS.quad, FS.haze) };
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const FLAKES = 15000, seeds = new Float32Array(FLAKES * 4).map(() => Math.random());
    const flakes = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, flakes); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    const names = who.map((n) => lettering(gl, n));
    const film = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, film);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));

    // how far the snow has fallen and swirled by each frame, added up once
    const total = C.frames.length, fall = [0], spin = [0];
    for (let f = 1; f <= total + 2; f++) { const s = gust(F, f); fall[f] = fall[f - 1] + (0.17 + s * 0.5) / FPS; spin[f] = spin[f - 1] + (0.03 + s * s * 3.4) / FPS; }
    const at = (arr, f) => { const i = Math.max(0, Math.min(total, Math.floor(f))); return arr[i] + (arr[i + 1] - arr[i]) * (f - i); };

    const run = { root, video, gl, dead: false, raf: 0 };
    cur = run;
    const useQuad = (pr) => { gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); const l = pr.a('p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); };
    const camera = (pr, c) => { gl.uniform4fv(pr.u.cam, c.c); gl.uniform1f(pr.u.k, c.k); gl.uniform1f(pr.u.mirror, mirror); };

    let shown = 0, stamp = 0, have = false;
    function draw(now) {
      if (!have) return;
      const fr = Math.max(1, Math.min(total, shown)), c = C.frames[fr - 1];
      const f = Math.min(total, fr + (video.paused ? 0 : Math.min(1.5, (now - stamp) / 1000 * FPS)));     // the snow moves between film frames too
      const s = gust(F, f), t = f / FPS;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      useQuad(P.quad);
      gl.bindTexture(gl.TEXTURE_2D, film);
      gl.uniform1f(P.quad.u.mirror, mirror);
      gl.uniform1f(P.quad.u.fade, smooth(f / 26));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.DST_COLOR, gl.ZERO);
      useQuad(P.sign);
      camera(P.sign, c);
      gl.uniform2f(P.sign.u.size, F.w / 2, F.h / 2);
      F.signs.forEach(([x, y], i) => {
        const q = c.q[i];
        if (q.some((v) => v === -9999)) return;                   // behind the camera
        gl.bindTexture(gl.TEXTURE_2D, names[i]);
        gl.uniform3f(P.sign.u.at, x, y, F.signZ);
        const width = Math.hypot(q[2] - q[0], q[3] - q[1]) || 1;
        gl.uniform1f(P.sign.u.lod, Math.max(0, Math.log2(1024 / width), Math.log2(Math.max(1, q[8] * 0.5 * 1024 / width))));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });

      if (s > 0.35) {
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        useQuad(P.haze);
        gl.uniform1f(P.haze.u.mirror, 0); gl.uniform1f(P.haze.u.t, t);
        gl.uniform1f(P.haze.u.amt, 1.2 * smooth((s - 0.35) / 0.6));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);                 // light on light: a flake never darkens what is behind it
      gl.useProgram(P.snow.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, flakes);
      const l = P.snow.a('seed'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
      camera(P.snow, c);
      gl.uniform1f(P.snow.u.storm, s); gl.uniform1f(P.snow.u.focus, c.f); gl.uniform1f(P.snow.u.lens, c.a * 0.8);
      const night = f > F.dark ? 1 - 0.55 * smooth((f - F.dark) / 14) * (1 - smooth((f - F.home) / 30)) : 1;
      const smear = s > 0.12 ? 7 : 1;                             // fast flakes streak
      gl.uniform1f(P.snow.u.dim, (0.72 / (smear > 1 ? 2.6 : 1)) * night * smooth(f / 26));
      for (let i = 0; i < smear; i++) {
        const g = Math.max(0, f - i * 0.12 / (1 + 1.6 * s));
        gl.uniform1f(P.snow.u.t, g / FPS); gl.uniform1f(P.snow.u.fall, at(fall, g)); gl.uniform1f(P.snow.u.spin, at(spin, g));
        gl.drawArrays(gl.POINTS, 0, FLAKES);
      }
    }
    function take(mediaTime) {
      gl.bindTexture(gl.TEXTURE_2D, film);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
      shown = Math.floor(mediaTime * FPS + 0.5) + 1; stamp = performance.now(); have = true;
    }
    const cues = [];
    const cue = (f, fn) => cues.push({ f, fn });
    F.visits.forEach(([i, f]) => cue(f - 8, () => o.sp('lit', { name: who[i] })));
    cue(F.visits[F.visits.length - 1][1] + 58, () => o.sp('lit', { name: null }));
    F.out.forEach(([sign, f], i) => cue(i === F.out.length - 1 ? F.home : f + 40, () => { o.sp('burst', { name: who[sign] }); o.status(F.out.length - i, i === F.out.length - 1 ? 'We have a winner!' : 'still glowing'); }));
    cues.sort((a, b) => a.f - b.f);

    run.frame = (f) => { shown = f; stamp = performance.now(); draw(stamp); };   // for checking single frames
    return new Promise((resolve, reject) => {
      run.finish = (ok) => { if (run.settled) return; run.settled = true; resolve(ok); };
      const loop = (now) => {
        if (run.dead) return;
        run.raf = requestAnimationFrame(loop);
        video.muted = XMAS.audio.isMuted();
        draw(now);
        while (cues.length && shown >= cues[0].f) cues.shift().fn();
        root.classList.toggle('titled', shown > 20 && shown < 112);
      };
      if (video.requestVideoFrameCallback) {
        const next = (now, meta) => { if (run.dead) return; take(meta.mediaTime); video.requestVideoFrameCallback(next); };
        video.requestVideoFrameCallback(next);
      } else video.addEventListener('timeupdate', () => take(video.currentTime));
      video.addEventListener('ended', () => run.finish(true));
      video.addEventListener('error', () => reject(new Error('film')));
      run.raf = requestAnimationFrame(loop);
      // the tree fades to black, and the film rises out of it
      gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'power1.inOut', onComplete: () => { if (!run.dead) video.play().catch(() => { video.muted = true; video.play().catch(reject); }); } });
    });
  }
  /* Take the film away: at once, or fading over the winner's card. */
  function stop(fade = 0) {
    const r = cur; cur = null;
    if (!r) return;
    const end = () => { r.dead = true; cancelAnimationFrame(r.raf); r.video.pause(); r.video.removeAttribute('src'); r.root.remove(); const x = r.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
    r.finish(false);
    if (fade) gsap.to(r.root, { opacity: 0, duration: fade, ease: 'power1.inOut', overwrite: true, onComplete: end }); else { gsap.killTweensOf(r.root); end(); }
  }

  XMAS.film = { load, play, stop, ready: (name) => Boolean(cache[name] && cache[name].ready), has: (name) => Boolean(FILMS[name]), get current() { return cur; } };
})();
