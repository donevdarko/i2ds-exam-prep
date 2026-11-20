/* GTA VI–inspired theme layer.
   Adds the sunset sky, a car that drives along the bottom road as you scroll (GSAP ScrollTrigger),
   scroll reveals, a Three.js "night drive" hero on the dashboard, a YouTube radio that resumes
   across pages, and a "mission passed" banner when a section is marked done.
   Everything is decoration: if a CDN is unreachable the study site works exactly as before. */
(function () {
  'use strict';

  const VNP = window.VNP || {};
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GSAP = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/';
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

  const el = (tag, attrs, html) => { const n = document.createElement(tag); if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]); if (html != null) n.innerHTML = html; return n; };
  const loadScript = src => new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = () => res(true); s.onerror = () => res(false); document.head.append(s); });
  const ready = f => (VNP.onReady ? VNP.onReady(f) : document.addEventListener('DOMContentLoaded', f));
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };

  /* ------------------------------------------------------------------ artwork */
  const PALM = '<svg class="palm {c}" viewBox="0 0 200 300" aria-hidden="true"><path d="M95 300C101 225 92 150 112 72l8 2c-15 76-8 150-10 226z"/>' +
    '<path d="M116 70Q70 38 18 72Q70 52 116 78z"/><path d="M116 70Q82 18 38 18Q86 34 116 74z"/><path d="M116 70Q130 8 172 8Q136 30 119 74z"/>' +
    '<path d="M116 70Q162 38 198 82Q156 58 118 78z"/><path d="M116 70Q152 70 170 124Q140 86 116 78z"/><path d="M116 70Q80 80 62 132Q88 92 116 78z"/>' +
    '<path d="M116 70Q113 22 94 0Q121 24 121 72z"/></svg>';
  const CAR = '<svg viewBox="0 0 112 40" aria-hidden="true"><defs>' +
    '<linearGradient id="vcBody" x1="0" x2="1"><stop offset="0" stop-color="#7b3cff"/><stop offset=".55" stop-color="#ff2e93"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient>' +
    '<linearGradient id="vcBeam" x1="0" x2="1"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></linearGradient>' +
    '<filter id="vcBlur"><feGaussianBlur stdDeviation="2.4"/></filter></defs>' +
    '<g class="flip"><ellipse cx="56" cy="34" rx="48" ry="3.5" fill="#ff2e93" opacity=".75" filter="url(#vcBlur)"/>' +
    '<polygon class="beam" points="108,21 160,12 160,32" fill="url(#vcBeam)"/>' +
    '<path d="M3 29L7 21Q19 17 33 16L45 8Q52 4.5 66 4.5L78 5.5Q85 7 91 14L104 17Q110 19 110 25L110 30L3 30Z" fill="url(#vcBody)"/>' +
    '<path d="M47 9Q54 6.6 64 6.6L76 7.5Q80.5 8.6 84 14L43 15Z" fill="#1a0838"/><path d="M63 6.8L64 14.6" stroke="url(#vcBody)" stroke-width="1.6"/>' +
    '<path d="M50 9.4L58 8" stroke="#22e3e8" stroke-width="1.2" opacity=".8"/><path d="M6 22.5L12 22" stroke="#ff2244" stroke-width="2.4" stroke-linecap="round"/>' +
    '<rect x="104" y="19.5" width="5.5" height="3" rx="1.4" fill="#fff6c2"/><path d="M14 24.5H100" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/>' +
    '<g class="wheel" data-x="26"><circle cx="26" cy="30" r="7.2" fill="#0d0518"/><circle cx="26" cy="30" r="4.2" fill="none" stroke="#22e3e8" stroke-width="1.4"/><path d="M26 26v8M22 30h8" stroke="#22e3e8" stroke-width="1.1"/></g>' +
    '<g class="wheel" data-x="88"><circle cx="88" cy="30" r="7.2" fill="#0d0518"/><circle cx="88" cy="30" r="4.2" fill="none" stroke="#22e3e8" stroke-width="1.4"/><path d="M88 26v8M84 30h8" stroke="#22e3e8" stroke-width="1.1"/></g>' +
    '</g></svg>';

  /* ------------------------------------------------------------------ sky + road */
  const sky = el('div', { class: 'vc-sky', 'aria-hidden': 'true' },
    '<div class="sky"></div><div class="stars"></div><div class="sun"></div>' +
    PALM.replace('{c}', 'l') + PALM.replace('{c}', 'l2') + PALM.replace('{c}', 'r'));
  const road = el('div', { class: 'vc-road', 'aria-hidden': 'true' }, '<div class="lane"></div><div class="vc-car">' + CAR + '</div>');
  document.body.prepend(sky);
  document.body.append(road);
  const car = road.querySelector('.vc-car');
  const lane = road.querySelector('.lane');
  const wheels = car.querySelectorAll('.wheel');

  /* ------------------------------------------------------------------ GSAP: car, parallax, reveals */
  const gsapReady = loadScript(GSAP + 'gsap.min.js')
    .then(ok => ok && loadScript(GSAP + 'ScrollTrigger.min.js'))
    .then(ok => { if (ok && window.gsap && window.ScrollTrigger) { gsap.registerPlugin(ScrollTrigger); return true; } return false; });

  gsapReady.then(ok => {
    if (!ok) return;
    const carW = () => car.getBoundingClientRect().width;
    const range = () => Math.max(0, window.innerWidth - carW());
    const xTo = gsap.quickTo(car, 'x', { duration: reduce ? 0.01 : 0.9, ease: 'power3.out' });
    let lastX = 0, spin = 0, laneX = 0;
    // wheels and lane markings follow the car's real movement, so they also settle when it stops
    gsap.ticker.add(() => {
      const x = gsap.getProperty(car, 'x'); const dx = x - lastX; lastX = x;
      if (Math.abs(dx) < 0.01) return;
      spin += dx / (2 * Math.PI * 7.2) * 360;
      wheels.forEach(w => w.setAttribute('transform', 'rotate(' + spin.toFixed(1) + ' ' + w.dataset.x + ' 30)'));
      laneX -= dx * 0.35; lane.style.backgroundPosition = laneX.toFixed(1) + 'px 0';
    });
    // drive in on load, then let the scroll position steer
    gsap.fromTo(car, { x: -160 }, { x: 0, duration: reduce ? 0 : 1.6, ease: 'power2.out', onComplete: () => { lastX = 0; } });
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate(self) { xTo(self.progress * range()); car.classList.toggle('rev', self.direction < 0); }
    });

    if (!reduce) {
      // the sun sets and the palms drift as you scroll down the page
      gsap.to(sky.querySelector('.sun'), { yPercent: 38, scale: 1.08, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1.2 } });
      gsap.to(sky.querySelector('.palm.l'), { yPercent: 10, rotate: -2, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1 } });
      gsap.to(sky.querySelector('.palm.r'), { yPercent: 14, rotate: 2, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1 } });
      gsap.to(sky.querySelector('.palm.l2'), { yPercent: 20, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1.5 } });
    }

    ready(() => {
      initReveals();
      // chrome and data render asynchronously; recompute trigger positions once things settle
      setTimeout(() => ScrollTrigger.refresh(), 400);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    });
  });

  function initReveals() {
    if (reduce) return;
    // wait for the page's own hash jump, then only hide what is still below the fold
    setTimeout(() => {
      const sel = 'main.page > :not(section):not(.vc-hero):not(.topic-grid):not(script), main.page > section > :not(script), .topic-grid > .topic-card';
      const items = Array.from(document.querySelectorAll(sel)).filter(n => n.getBoundingClientRect().top > window.innerHeight * 0.95);
      if (!items.length) return;
      gsap.set(items, { autoAlpha: 0, y: 34 });
      // IntersectionObserver instead of ScrollTrigger positions: formulas, widgets and quizzes keep
      // changing the layout after load, and an observer never works from stale measurements
      let queue = [], flush = null;
      const show = () => { gsap.to(queue, { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power3.out', stagger: 0.07, overwrite: true, clearProps: 'transform,opacity,visibility' }); queue = []; flush = null; };
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          // anything already scrolled past (a jump to an anchor) appears at once
          if (e.isIntersecting || e.boundingClientRect.bottom < 0) { io.unobserve(e.target); queue.push(e.target); }
        });
        if (queue.length && !flush) flush = requestAnimationFrame(show);
      }, { rootMargin: '0px 0px -6% 0px' });
      items.forEach(n => io.observe(n));
    }, 150);
  }

  /* ------------------------------------------------------------------ mission passed */
  ready(() => {
    const main = document.querySelector('main.page'); if (!main) return;
    const toast = el('div', { class: 'vc-toast', 'aria-live': 'polite' });
    new MutationObserver(list => {
      for (const m of list) {
        const t = m.target;
        if (t.classList && t.classList.contains('section-done') && t.classList.contains('is-done') && !/\bis-done\b/.test(m.oldValue || '')) { passed(t); break; }
      }
    }).observe(main, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });

    function passed(box) {
      const sec = box.closest('section');
      const h = sec && sec.querySelector('h2');
      const name = h ? h.textContent.replace(/^\s*\d+\s*/, '').replace('#', '').trim() : '';
      toast.innerHTML = '<b>Mission passed</b><span>' + (name ? name.replace(/[<>&]/g, '') + ' · ' : '') + 'Respect +</span>';
      document.body.append(toast);
      if (!window.gsap || reduce) { toast.style.opacity = 1; setTimeout(() => toast.remove(), 1800); return; }
      gsap.timeline({ onComplete: () => toast.remove() })
        .fromTo(toast, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(2.2)' })
        .to(toast, { autoAlpha: 0, y: -30, duration: 0.5, ease: 'power2.in' }, '+=1.4');
    }
  });

  /* ------------------------------------------------------------------ 3D hero (dashboard) */
  if (document.body.dataset.page === 'home') ready(() => { buildHero(); });

  function buildHero() {
    const main = document.querySelector('main.page'); if (!main) return;
    const hero = el('div', { class: 'vc-hero' },
      '<div class="vc-hero-text"><div class="kicker">★ Welcome to exam season</div><div class="big">Study&nbsp;Hard<br>Drive&nbsp;Fast</div>' +
      '<div class="sub">Introduction to Data Science · lectures, labs, quizzes and a mock exam</div></div>');
    main.prepend(hero);
    // the dashboard re-renders its content; keep the hero on top
    new MutationObserver(() => { if (main.firstElementChild !== hero) main.prepend(hero); }).observe(main, { childList: true });

    import(THREE_URL).then(THREE => nightDrive(THREE, hero)).catch(e => { console.warn('3D hero unavailable:', e && e.message); });
  }

  function nightDrive(THREE, hero) {
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
    catch (e) { console.warn('WebGL unavailable'); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    hero.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const HAZE = new THREE.Color('#4a1050');
    scene.fog = new THREE.Fog(HAZE, 30, 210);
    const camera = new THREE.PerspectiveCamera(58, 2, 0.1, 600);
    const uTime = { value: 0 };

    // sky dome (flat backdrop): violet night fading into a pink/orange horizon
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(1400, 500), new THREE.ShaderMaterial({
      depthWrite: false, fog: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec2 vUv; void main(){ float y = vUv.y;' +
        'vec3 c = mix(vec3(1.0,0.45,0.35), vec3(0.95,0.18,0.52), smoothstep(0.0,0.12,y));' +
        'c = mix(c, vec3(0.42,0.07,0.42), smoothstep(0.1,0.3,y)); c = mix(c, vec3(0.05,0.01,0.12), smoothstep(0.28,0.7,y));' +
        'gl_FragColor = vec4(c,1.); }'
    }));
    sky.position.set(0, 230, -300); scene.add(sky);

    // striped synthwave sun with a soft additive glow
    const sun = new THREE.Mesh(new THREE.CircleGeometry(46, 96), new THREE.ShaderMaterial({
      fog: false, uniforms: { uTime },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform float uTime; varying vec2 vUv; void main(){ float y = vUv.y;' +
        'if (y < 0.55) { float s = fract(y * 16.0 + uTime * 0.35); if (s < mix(0.62, 0.04, y / 0.55)) discard; }' +
        'vec3 c = mix(vec3(1.0,0.16,0.56), vec3(1.0,0.55,0.22), smoothstep(0.1,0.6,y)); c = mix(c, vec3(1.0,0.9,0.5), smoothstep(0.6,1.0,y));' +
        'gl_FragColor = vec4(c,1.); }'
    }));
    sun.position.set(0, 30, -270); scene.add(sun);
    const glowTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
      const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      r.addColorStop(0, 'rgba(255,120,170,.9)'); r.addColorStop(0.35, 'rgba(255,60,140,.35)'); r.addColorStop(1, 'rgba(255,40,120,0)');
      g.fillStyle = r; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    glow.position.set(0, 30, -275); scene.add(glow);

    // city skyline silhouettes with neon edges on both sides of the sun
    const city = new THREE.Group();
    const bMat = new THREE.MeshBasicMaterial({ color: '#0c0218', fog: false });
    const eMats = [new THREE.LineBasicMaterial({ color: '#ff2e93', transparent: true, opacity: 0.75, fog: false }), new THREE.LineBasicMaterial({ color: '#22e3e8', transparent: true, opacity: 0.6, fog: false })];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) {
      const side = i % 2 ? 1 : -1, w = 6 + rnd() * 12, h = 10 + rnd() * (i % 5 === 0 ? 70 : 34), d = 6 + rnd() * 8;
      const geo = new THREE.BoxGeometry(w, h, d);
      const m = new THREE.Mesh(geo, bMat);
      m.position.set(side * (34 + rnd() * 170), h / 2 - 2, -230 - rnd() * 40);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), eMats[i % 3 === 0 ? 1 : 0]); m.add(e);
      city.add(m);
    }
    scene.add(city);

    // neon grid highway with rolling dunes on both sides; scrolls toward the camera
    const groundGeo = new THREE.PlaneGeometry(420, 320, 140, 110); groundGeo.rotateX(-Math.PI / 2); groundGeo.translate(0, 0, -120);
    const ground = new THREE.Mesh(groundGeo, new THREE.ShaderMaterial({
      uniforms: { uTime, uFog: { value: HAZE } },
      vertexShader: 'uniform float uTime; varying vec2 vW; varying float vDist; void main(){ vec3 p = position;' +
        'float side = smoothstep(12.0, 46.0, abs(p.x)); float z = p.z - uTime * 22.0;' +
        'p.y += side * (sin(p.x * 0.11) * cos(z * 0.045 + 1.3) * 7.0 + 6.0) + (1.0 - side) * sin(z * 0.2) * 0.05;' +
        'vW = vec2(p.x, z); vec4 mv = modelViewMatrix * vec4(p,1.); vDist = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uFog; varying vec2 vW; varying float vDist; void main(){' +
        'vec2 q = vW / vec2(6.0, 6.0); vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q); float line = 1.0 - min(min(g.x, g.y), 1.0);' +
        'float side = smoothstep(8.0, 30.0, abs(vW.x));' +
        'vec3 neon = mix(vec3(1.0,0.18,0.58), vec3(0.13,0.89,0.91), side); vec3 col = vec3(0.06,0.01,0.11) + neon * line * 1.3;' +
        'float road = 1.0 - smoothstep(7.0, 7.6, abs(vW.x)); col = mix(col, vec3(0.03,0.0,0.06) + neon * line * 0.35, road);' +
        'float edge = smoothstep(0.35, 0.0, abs(abs(vW.x) - 7.3)); col += vec3(1.0,0.25,0.6) * edge * 1.4;' +
        'float dash = step(abs(vW.x), 0.22) * step(0.55, fract(vW.y / 9.0)); col += vec3(1.0,0.82,0.32) * dash;' +
        'col = mix(col, uFog, smoothstep(30.0, 210.0, vDist)); gl_FragColor = vec4(col,1.); }'
    }));
    scene.add(ground);

    // palm trees lining the highway, recycled as they pass the camera
    const palmMat = new THREE.MeshBasicMaterial({ color: '#0a0214', side: THREE.DoubleSide });
    function makePalm(lean) {
      const g = new THREE.Group();
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.6, 4, 0), new THREE.Vector3(lean * 1.8, 8, 0), new THREE.Vector3(lean * 3.4, 12, 0)]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.32, 6), palmMat));
      for (let i = 0; i < 9; i++) {
        const leaf = new THREE.PlaneGeometry(6.5, 1.1, 10, 1); leaf.translate(3.25, 0, 0);
        const pos = leaf.attributes.position;
        for (let k = 0; k < pos.count; k++) { const x = pos.getX(k); pos.setY(k, pos.getY(k) * (1 - x / 7) - x * x * 0.07); }
        leaf.rotateX(Math.PI / 2); leaf.rotateY(i / 9 * Math.PI * 2 + (i % 2) * 0.2);
        const m = new THREE.Mesh(leaf, palmMat); m.position.copy(curve.getPoint(1)); g.add(m);
      }
      return g;
    }
    const palms = [];
    const SPAN = 280, GAP = 20;
    for (let i = 0; i < SPAN / GAP; i++) for (const side of [-1, 1]) {
      const p = makePalm(side * -(0.3 + (i % 3) * 0.25));
      p.position.set(side * (11 + (i % 2) * 3), 0, 20 - i * GAP - (side > 0 ? GAP / 2 : 0));
      p.scale.setScalar(0.9 + ((i * 7) % 5) * 0.08);
      scene.add(p); palms.push(p);
    }

    // a low-slung sports car cruising ahead of the camera
    const carG = new THREE.Group();
    const carMat = new THREE.MeshBasicMaterial({ color: '#12041f' });
    const edge = (geo, color) => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color }));
    const bodyGeo = new THREE.BoxGeometry(3.4, 0.8, 6.8); const body = new THREE.Mesh(bodyGeo, carMat); body.position.y = 0.75; body.add(edge(bodyGeo, '#ff2e93'));
    const cabGeo = new THREE.BoxGeometry(2.6, 0.7, 3); const cab = new THREE.Mesh(cabGeo, carMat); cab.position.set(0, 1.45, 0.4); cab.add(edge(cabGeo, '#22e3e8'));
    carG.add(body, cab);
    const tailMat = new THREE.MeshBasicMaterial({ color: '#ff1f4b', fog: false });
    for (const x of [-1.2, 1.2]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), tailMat); t.position.set(x, 0.85, 3.41); carG.add(t); }
    const under = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 8), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    under.rotation.x = -Math.PI / 2; under.position.y = 0.05; carG.add(under);
    carG.position.set(2.6, 0, -14); scene.add(carG);

    // camera rig: mouse parallax + scroll (rises above the highway as the hero scrolls away)
    const rig = { y: 4.2, look: 6, mx: 0, my: 0, tx: 0, ty: 0 };
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); rig.tx = (e.clientX - r.left) / r.width - 0.5; rig.ty = (e.clientY - r.top) / r.height - 0.5; });
    hero.addEventListener('pointerleave', () => { rig.tx = rig.ty = 0; });
    const hookScroll = () => window.ScrollTrigger && gsap.to(rig, { y: 11, look: 2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 } });
    if (!reduce) gsapReady.then(ok => ok && hookScroll());

    function resize() {
      const w = hero.clientWidth, h = hero.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 640 ? 70 : 58; camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(hero); resize();

    const clock = new THREE.Clock();
    let visible = true, running = false;
    function frame() {
      const dt = Math.min(clock.getDelta(), 0.05);
      uTime.value += dt;
      for (const p of palms) { p.position.z += dt * 22; if (p.position.z > 24) p.position.z -= SPAN; }
      carG.position.x = 2.6 + Math.sin(uTime.value * 0.6) * 0.9; carG.rotation.y = Math.cos(uTime.value * 0.6) * 0.04;
      carG.position.y = Math.sin(uTime.value * 9) * 0.03;
      rig.mx += (rig.tx - rig.mx) * 0.05; rig.my += (rig.ty - rig.my) * 0.05;
      camera.position.set(rig.mx * 6, rig.y - rig.my * 2, 0);
      camera.lookAt(rig.mx * 2, rig.look, -60);
      renderer.render(scene, camera);
    }
    function loop() { if (!running) return; frame(); requestAnimationFrame(loop); }
    function setRunning() {
      const should = visible && !document.hidden && !reduce;
      if (should && !running) { running = true; clock.getDelta(); loop(); } else if (!should) running = false;
    }
    new IntersectionObserver(es => { visible = es[0].isIntersecting; setRunning(); }).observe(hero);
    document.addEventListener('visibilitychange', setRunning);
    uTime.value = 3; frame(); setRunning();
  }

  /* ------------------------------------------------------------------ radio */
  // Official Grand Theft Auto VI trailers from Rockstar Games' YouTube channel (Trailer 1, Trailer 2).
  // Any YouTube or YouTube Music playlist link can be loaded from the player instead.
  const DEFAULT_SOURCE = { type: 'videos', ids: ['QdBZY2fkU-0', 'VQRLujxTm3c'], label: 'GTA VI trailers' };
  const RKEY = 'vnp-radio-v1';
  const st = Object.assign({ src: DEFAULT_SOURCE, index: 0, time: 0, playing: false, vol: 60, mini: true }, store.get(RKEY, {}));
  const saveRadio = () => store.set(RKEY, st);

  const radio = el('section', { class: 'vc-radio' + (st.mini ? ' mini' : ''), 'aria-label': 'Radio player' },
    '<div class="rhead" role="button" tabindex="0" aria-expanded="' + !st.mini + '" title="Show / hide the radio">' +
      '<div class="dial"><div class="eq"><i></i><i></i><i></i><i></i></div></div>' +
      '<div class="meta"><div class="station">Neon FM 106.9</div><div class="track">Tap play to start the radio</div></div>' +
      '<span class="rbtn" aria-hidden="true">⌃</span></div>' +
    '<div class="resume" role="button" tabindex="0">▶ Tap to keep the radio playing</div>' +
    '<div class="rbody"><div class="screen"><div id="vc-yt"></div></div>' +
      '<div class="controls"><button class="rbtn" data-a="prev" aria-label="Previous track">⏮</button>' +
      '<button class="rbtn main" data-a="play" aria-label="Play">▶</button>' +
      '<button class="rbtn" data-a="next" aria-label="Next track">⏭</button></div>' +
      '<label class="vol">Vol <input type="range" min="0" max="100" value="' + st.vol + '" aria-label="Volume"></label>' +
      '<form class="src"><input type="url" placeholder="Paste a YouTube / YouTube Music playlist link" aria-label="Playlist link"><button type="submit">Load</button><button type="button" data-a="reset" title="Back to the GTA VI trailers">↺</button></form>' +
      '<p class="hint">Playing: <b class="srcname"></b>. Paste the official GTA VI soundtrack playlist from ' +
      '<a href="https://music.youtube.com/search?q=grand+theft+auto+vi+soundtrack" target="_blank" rel="noopener">YouTube Music</a> to switch stations.</p></div>');
  document.body.append(radio);
  const $r = s => radio.querySelector(s);
  const playBtn = $r('[data-a="play"]'), trackEl = $r('.track'), srcName = $r('.srcname'), headEl = $r('.rhead'), arrow = $r('.rhead .rbtn');
  srcName.textContent = st.src.label || 'custom playlist';
  arrow.textContent = st.mini ? '⌃' : '⌄';

  let player = null, apiLoaded = false, pendingPlay = false;

  function toggleMini() {
    st.mini = !st.mini; radio.classList.toggle('mini', st.mini);
    headEl.setAttribute('aria-expanded', String(!st.mini)); arrow.textContent = st.mini ? '⌃' : '⌄'; saveRadio();
  }
  headEl.addEventListener('click', toggleMini);
  headEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMini(); } });

  function ensurePlayer(cb) {
    if (player && player.playVideo) return cb && cb();
    if (cb) pendingPlay = true;
    if (apiLoaded) return; apiLoaded = true;
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); createPlayer(); };
    loadScript('https://www.youtube.com/iframe_api').then(ok => { if (!ok) trackEl.textContent = 'Radio offline (YouTube unreachable)'; });
  }

  function cueSource(autoplay, index, time) {
    const s = st.src, opts = { index: index || 0, startSeconds: time || 0 };
    if (s.type === 'list') { opts.list = s.id; opts.listType = 'playlist'; } else { opts.playlist = s.ids; }
    autoplay ? player.loadPlaylist(opts) : player.cuePlaylist(opts);
  }

  function createPlayer() {
    player = new YT.Player('vc-yt', {
      host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%',
      playerVars: { playsinline: 1, rel: 0, modestbranding: 1, origin: location.origin },
      events: {
        onReady() {
          player.setVolume(st.vol);
          const resume = st.playing || pendingPlay;
          cueSource(resume, st.index, st.time);
          if (resume) setTimeout(() => { if (player.getPlayerState() !== YT.PlayerState.PLAYING) radio.classList.add('blocked'); }, 2500);
        },
        onStateChange(e) {
          const playing = e.data === YT.PlayerState.PLAYING;
          radio.classList.toggle('playing', playing);
          playBtn.textContent = playing ? '❚❚' : '▶'; playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
          if (playing) { radio.classList.remove('blocked'); st.playing = true; }
          if (e.data === YT.PlayerState.PAUSED) st.playing = false;
          const d = player.getVideoData && player.getVideoData();
          if (d && d.title) trackEl.textContent = d.title;
          remember();
        },
        onError() { trackEl.textContent = 'This track cannot be embedded, skipping…'; setTimeout(() => player.nextVideo(), 1200); }
      }
    });
  }

  function remember() {
    if (!player || !player.getCurrentTime) return;
    const i = player.getPlaylistIndex(); if (i >= 0) st.index = i;
    st.time = Math.floor(player.getCurrentTime() || 0);
    saveRadio();
  }
  setInterval(() => { if (player && player.getPlayerState && player.getPlayerState() === 1) remember(); }, 4000);
  // remember position when leaving the page so the next page picks up where this one stopped
  window.addEventListener('pagehide', () => { if (player && player.getPlayerState) { st.playing = player.getPlayerState() === 1; remember(); } });

  function play() { ensurePlayer(() => { player.playVideo(); radio.classList.remove('blocked'); }); }
  radio.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    e.stopPropagation();
    const a = b.dataset.a;
    if (a === 'play') {
      if (player && player.getPlayerState && player.getPlayerState() === 1) { player.pauseVideo(); st.playing = false; saveRadio(); }
      else play();
    }
    if (a === 'next') ensurePlayer(() => player.nextVideo());
    if (a === 'prev') ensurePlayer(() => player.previousVideo());
    if (a === 'reset') setSource(DEFAULT_SOURCE);
  });
  $r('.resume').addEventListener('click', play);
  $r('.vol input').addEventListener('input', e => { st.vol = +e.target.value; if (player && player.setVolume) player.setVolume(st.vol); saveRadio(); });

  function parseSource(text) {
    text = (text || '').trim(); if (!text) return null;
    let url = null; try { url = new URL(text); } catch (e) { /* not a URL */ }
    if (url) {
      const list = url.searchParams.get('list');
      if (list) return { type: 'list', id: list, label: 'custom playlist' };
      const v = url.searchParams.get('v') || (url.hostname === 'youtu.be' ? url.pathname.slice(1) : null);
      if (v) return { type: 'videos', ids: [v], label: 'custom track' };
      return null;
    }
    if (/^(PL|OLAK5uy_|RD|UU|FL|LL)[\w-]{8,}$/.test(text)) return { type: 'list', id: text, label: 'custom playlist' };
    if (/^[\w-]{11}$/.test(text)) return { type: 'videos', ids: [text], label: 'custom track' };
    return null;
  }
  function setSource(src) {
    st.src = src; st.index = 0; st.time = 0; saveRadio();
    srcName.textContent = src.label || 'custom playlist';
    ensurePlayer(() => cueSource(true, 0, 0));
  }
  $r('.src').addEventListener('submit', e => {
    e.preventDefault();
    const inp = $r('.src input'); const src = parseSource(inp.value);
    if (!src) { inp.setCustomValidity('That does not look like a YouTube link or playlist id'); inp.reportValidity(); setTimeout(() => inp.setCustomValidity(''), 2000); return; }
    inp.value = ''; setSource(src);
  });

  // build the player right away when music was playing on the previous page, otherwise on first use
  if (st.playing) ensurePlayer();
  else {
    const warm = () => { ensurePlayer(); radio.removeEventListener('pointerenter', warm); };
    radio.addEventListener('pointerenter', warm);
    setTimeout(() => ensurePlayer(), 2500);
  }
})();
