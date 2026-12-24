(() => {
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- loader: words move apart, then the page opens ---------- */
if (html.classList.contains('ld')) {
  try { sessionStorage.goria = 1 } catch (e) {}
  setTimeout(() => html.classList.add('ld-out'), 2000);
  setTimeout(() => html.classList.remove('ld', 'ld-out'), 2800);
}

/* ---------- cover: the wind moves the cloth, the wordmark stands behind it (WebGL) ---------- */
const pinned = $('.cover__pin');
if (pinned && !reduce) {
  const cv = $('.wind', pinned), pic = $('.cover__i', pinned), mark = $('.cover__mark .gw', pinned), gl = cv.getContext('webgl', { antialias: false, alpha: false });
  const fs = `precision highp float;
  uniform sampler2D img,msk,logo;uniform vec4 fit;uniform vec2 r,m;uniform float t,ax,gust;
  float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  void main(){
    vec2 uv=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/r;
    vec2 q=fit.xy+uv*fit.zw+m*.006;
    float a=mix(q.x,q.y,ax),g=texture2D(msk,q).g;
    float p1=a*13.+t*1.7,p2=a*29.+t*2.9+1.3;
    float power=(.75+.25*sin(t*.43)+gust);
    float d=g*power*(sin(p1)*.017+sin(p2)*.0055*g);
    vec2 q2=q+mix(vec2(sin(p2)*.002*g,d),vec2(d*1.5,sin(p2)*.002*g),ax);
    vec3 c=texture2D(img,q2).rgb;vec3 k=texture2D(msk,q2).rgb;
    float cloth=smoothstep(.12,.42,k.r);
    c*=1.+cloth*g*power*(cos(p1)*.13+cos(p2)*.06);
    float f=ns(vec2(q.x*2.6+t*.035,q.y*8.))*.6+ns(vec2(q.x*6.+t*.06,q.y*17.+3.))*.4;
    c=mix(c,vec3(.795,.815,.845),k.b*(1.-cloth)*smoothstep(.46,.86,f)*.62);
    c=mix(c,vec3(.078,.07,.067),texture2D(logo,uv).a*(1.-cloth));
    c+=(hash(gl_FragCoord.xy+floor(t*12.)*7.1)-.5)*.045;
    gl_FragColor=vec4(c,1.);
  }`;
  const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); return s };
  const pr = gl && gl.createProgram();
  if (pr) { gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr) }
  if (pr && gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), u = Object.fromEntries(['fit', 'r', 'm', 't', 'ax', 'gust'].map(n => [n, U(n)]));
    const tex = ['img', 'msk', 'logo'].map((n, i) => {
      const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(U(n), i);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return src => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src) };
    });
    const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src });
    const word = new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 240 2041 666" width="2041" height="666">${$('#gw').innerHTML}</svg>`], { type: 'image/svg+xml' });
    let ink = null, now = '', seen = false, raf = 0, mx = 0, my = 0, tx = 0, ty = 0, gust = 0, last = 0, q = 1, n = 0, sum = 0, was = 0, still = false;
    const size = () => {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w || !ink) return;
      const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (w * h))) * q;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height);
      const c = document.createElement('canvas'), a = mark.getBoundingClientRect(), b = cv.getBoundingClientRect(); c.width = cv.width; c.height = cv.height;
      c.getContext('2d').drawImage(ink, (a.left - b.left) * d, (a.top - b.top) * d, a.width * d, a.height * d); tex[2](c);
      const ir = pic.naturalWidth / pic.naturalHeight, r = w / h, [fx, fy] = getComputedStyle(pic).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      const sw = Math.min(1, r / ir), sh = Math.min(1, ir / r);
      gl.uniform4f(u.fit, (1 - sw) * fx, (1 - sh) * fy, sw, sh); gl.uniform2f(u.r, cv.width, cv.height); gl.uniform1f(u.ax, ir < 1 ? 1 : 0);
      if (still) gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = ms => {
      mx = lerp(mx, tx, .04); my = lerp(my, ty, .04); gust *= .985;
      gl.uniform1f(u.t, ms / 1000 + 4); gl.uniform2f(u.m, mx, my); gl.uniform1f(u.gust, gust);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      /* a slow machine gets a slightly smaller canvas, a very slow one gets one sharp still frame */
      if (ink && was && ms - was < 1000) { sum += ms - was; if (++n === 16) { const avg = sum / n; n = sum = 0; if (avg > 30) { if (q === 1) { q = .8; size() } else { q = 1; still = true; size() } } } }
      was = still ? 0 : ms;
      if (seen && !still) raf = requestAnimationFrame(frame);
    };
    const start = async () => {
      if (!pic.complete || !pic.naturalWidth || now === pic.currentSrc) return;
      now = pic.currentSrc;
      try { const k = await load(now.replace('.webp', '-mask.webp')); if (!ink) ink = await load(URL.createObjectURL(word)); tex[0](pic); tex[1](k) } catch (e) { return }
      size(); frame(0); pinned.classList.add('on');
    };
    pic.addEventListener('load', start); start(); addEventListener('resize', size);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(raf); was = 0; if (seen && !still) raf = requestAnimationFrame(frame) }).observe(cv);
    addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5; gust = Math.min(.9, gust + Math.abs(x - last) * .9); last = x; tx = x; ty = e.clientY / innerHeight - .5 }, { passive: true });
  }
}

/* ---------- the editor's desk: prints can be moved by hand ---------- */
const desk = $('.desk');
if (desk) {
  let z = 10;
  $$('.prints li', desk).forEach(li => {
    let x = 0, y = 0, vx = 0, vy = 0, on = false, px = 0, py = 0, raf = 0;
    const put = () => { li.style.translate = `${x}px ${y}px` };
    const slide = () => { vx *= .93; vy *= .93; x += vx; y += vy; bound(); put(); if (Math.hypot(vx, vy) > .2) raf = requestAnimationFrame(slide) };
    const bound = () => { const lx = li.offsetLeft, ly = li.offsetTop, w = li.offsetWidth, h = li.offsetHeight; x = clamp(x, -lx - w * .3, desk.clientWidth - lx - w * .7); y = clamp(y, -ly - h * .2, desk.clientHeight - ly - h * .8) };
    li.addEventListener('pointerdown', e => { if (e.button) return; on = true; cancelAnimationFrame(raf); px = e.clientX; py = e.clientY; vx = vy = 0; li.style.zIndex = ++z; li.setPointerCapture(e.pointerId); li.classList.add('held') });
    li.addEventListener('pointermove', e => { if (!on) return; vx = e.clientX - px; vy = e.clientY - py; px = e.clientX; py = e.clientY; x += vx; y += vy; bound(); put() });
    const drop = () => { if (!on) return; on = false; vx = clamp(vx, -26, 26); vy = clamp(vy, -26, 26); li.classList.remove('held'); if (!reduce) raf = requestAnimationFrame(slide) };
    li.addEventListener('pointerup', drop); li.addEventListener('pointercancel', drop);
  });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { desk.classList.add('laid'); o.disconnect() } }, { threshold: .12 }).observe(desk);
}

/* ---------- a case opens from its own photograph (view transition) ---------- */
$$('.scene a,.grid a,.next').forEach(a => a.addEventListener('click', () => {
  $$('.ch figure img').forEach(i => { i.style.viewTransitionName = 'none' });
  const i = $('img', a); if (i) i.style.viewTransitionName = 'case';
}));

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv,.lines').forEach(e => io.observe(e));

/* ---------- the season: strokes are drawn as a card appears, the strip moves sideways ---------- */
const sk = $('.sk');
let strip = null;
if (sk && !reduce) {
  const load = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    load.disconnect();
    let pen;
    try { pen = await (await fetch(document.body.dataset.root + 'assets/js/pen.json')).json() } catch (err) { return }
    sk.classList.add('pen');
    const draw = (li, c, d) => {
      const k = Math.min(devicePixelRatio || 1, 2), z = c.clientHeight * k / d.h, g = c.getContext('2d');
      c.width = Math.round(c.clientWidth * k); c.height = Math.round(c.clientHeight * k);
      g.lineWidth = 1.3 * z; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#22344D';
      const total = d.s.length, t0 = performance.now(); let n = 0;
      const step = now => {
        const to = Math.ceil(total * clamp((now - t0) / 1500));
        g.beginPath();
        for (; n < to; n++) { const s = d.s[n]; g.moveTo(s[0] * z, s[1] * z); for (let i = 2; i < s.length; i += 2) g.lineTo(s[i] * z, s[i + 1] * z) }
        g.stroke();
        n < total ? requestAnimationFrame(step) : li.classList.add('full');
      };
      requestAnimationFrame(step);
    };
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); const c = $('canvas', e.target); draw(e.target, c, pen[c.dataset.pen]) } }), { threshold: .3 });
    $$('li', sk).forEach(li => seen.observe(li));
  }, { rootMargin: '80% 0px' });
  load.observe(sk);

  const track = $('.sk__track', sk), wide = matchMedia('(min-width:1000px) and (min-height:560px)');
  let shift = 0;
  const fit = () => {
    sk.classList.toggle('pin', wide.matches);
    if (!wide.matches) { strip = null; sk.style.height = ''; track.style.transform = ''; return }
    track.scrollLeft = 0;
    shift = Math.max(0, track.scrollWidth - innerWidth);
    sk.style.height = innerHeight + shift * .8 + 'px';
    strip = () => { const r = sk.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) track.style.transform = `translate3d(${-shift * clamp(-r.top / (r.height - innerHeight))}px,0,0)` };
    strip();
  };
  fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit);
}

/* ---------- scroll: progress of blocks, header theme ---------- */
const cover = reduce ? null : $('.cover'), hd = $('#hd'), prog = reduce ? [] : $$('[data-p]'), themed = $$('main [data-theme], .ft');
let lastY = scrollY, queued = false, quiet = 0;
/* a jump to an anchor keeps the header in place */
const hold = () => { quiet = performance.now() + 1200 };
if (location.hash) { hold(); addEventListener('load', hold) }
addEventListener('hashchange', hold);
function tick() {
  queued = false;
  const vh = innerHeight, y = scrollY;
  for (const e of prog) {
    const r = e.getBoundingClientRect();
    if (r.top < vh * 1.2 && r.bottom > -vh * .2) e.style.setProperty('--p', clamp((vh - r.top) / (vh + r.height) * 1.25).toFixed(4));
  }
  if (cover && y < vh * 1.5) cover.style.setProperty('--s', clamp(y / vh).toFixed(4));
  if (strip) strip();
  let theme = hd.dataset.theme;
  for (const e of themed) { const r = e.getBoundingClientRect(); if (r.top <= 38 && r.bottom > 38) theme = e.dataset.theme }
  if (!html.classList.contains('menu-on')) hd.dataset.theme = theme;
  hd.classList.toggle('solid', y > vh * .5);
  if (Math.abs(y - lastY) > 6) { hd.classList.toggle('away', y > lastY && y > 120 && performance.now() > quiet && !html.classList.contains('menu-on')); lastY = y }
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(tick) } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); tick();

/* ---------- menu ---------- */
const mb = $('#menuBtn'), menu = $('#menu'), rest = [$('main'), $('.ft')];
const setMenu = on => {
  menu.hidden = !on; mb.setAttribute('aria-expanded', on);
  const s = $('span', mb); s.textContent = on ? s.dataset.close : s.dataset.open;
  html.classList.toggle('menu-on', on); document.body.style.overflow = on ? 'hidden' : '';
  rest.forEach(e => e.inert = on);
  hd.classList.remove('away');
  if (on) hd.dataset.theme = 'dark'; else tick();
};
mb.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false) });
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mb.focus() } });
matchMedia('(min-width:1101px)').addEventListener('change', e => { if (e.matches && !menu.hidden) setMenu(false) });

/* ---------- film: vertical cut on tall screens, live previews ---------- */
const film = $('#film'), media = n => document.body.dataset.root + 'assets/video/' + n + '.mp4', tall = matchMedia('(max-aspect-ratio:4/5)');
$$('video[data-loop]').forEach(v => {
  const small = v.closest('.filmcard');
  v.poster = document.body.dataset.root + 'assets/img/film-poster' + (tall.matches ? '-v' : '') + '.webp';
  if (reduce) return;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!v.src) v.src = media(small || tall.matches ? 'loop-v' : 'loop'); v.play().catch(() => {}) } else v.pause();
  }).observe(v);
});
if (film) {
  const v = $('video', film), s = $('.film__s', film), bar = $('i', film);
  const label = () => { s.textContent = v.muted ? s.dataset.on : s.dataset.off };
  const open = () => {
    const src = media(tall.matches ? 'goria-film-v' : 'goria-film');
    film.classList.toggle('tall', tall.matches);
    if (v.getAttribute('src') !== src) v.setAttribute('src', src);
    document.body.style.overflow = 'hidden';
    film.showModal(); v.currentTime = 0; v.muted = false; label();
    v.play().catch(() => { v.muted = true; label(); v.play().catch(() => {}) });
  };
  $$('[data-film]').forEach(b => b.addEventListener('click', open));
  $('.film__x', film).addEventListener('click', () => film.close());
  film.addEventListener('close', () => { v.pause(); document.body.style.overflow = '' });
  v.addEventListener('ended', () => film.close());
  v.addEventListener('timeupdate', () => { bar.style.transform = `scaleX(${v.currentTime / (v.duration || 1)})` });
  s.addEventListener('click', () => { v.muted = !v.muted; label() });
}

/* ---------- services: the photograph travels to the line you point at, or changes by itself on a phone ---------- */
const pics = $$('.svc__p img');
if (pics.length) {
  let cur = 0;
  const box = $('.svc__p'), free = matchMedia('(min-width:1101px)');
  const show = n => { if (n !== cur) { pics[cur].classList.remove('on'); pics[cur = n].classList.add('on') } };
  let ax = 0, ay = 0, bx = 0, by = 0, run = 0;
  const go = () => { ax = lerp(ax, bx, reduce ? 1 : .11); ay = lerp(ay, by, reduce ? 1 : .11); box.style.translate = `${ax.toFixed(1)}px ${ay.toFixed(1)}px`; run = Math.abs(ax - bx) + Math.abs(ay - by) > .4 ? requestAnimationFrame(go) : 0 };
  const to = (li, cx) => {
    if (!free.matches) return;
    const u = li.parentNode.getBoundingClientRect(), l = li.getBoundingClientRect(), b = box.getBoundingClientRect(), base = b.top - ay;
    by = clamp(l.top + l.height / 2 - b.height / 2, u.top, u.bottom - b.height) - base; bx = cx == null ? 0 : (cx / innerWidth - .5) * 60;
    if (!run) run = requestAnimationFrame(go);
  };
  $$('.svc li').forEach((li, i) => { li.addEventListener('pointerenter', e => { show(i); to(li, e.clientX) }); li.addEventListener('pointermove', e => to(li, e.clientX)); $('a', li).addEventListener('focus', () => { show(i); to(li) }) });
  free.addEventListener('change', () => { if (!free.matches) box.style.translate = '' });
  if (matchMedia('(hover:none)').matches && !reduce) {
    let id = 0;
    new IntersectionObserver(([e]) => { clearInterval(id); if (e.isIntersecting) id = setInterval(() => show((cur + 1) % pics.length), 2200) }).observe(box);
  }
}

/* ---------- cases: filter ---------- */
const filter = $('.filter');
if (filter) filter.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('button', filter).forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.grid li').forEach(li => li.hidden = !!b.dataset.f && !li.dataset.tags.split(' ').includes(b.dataset.f));
  $('.grid').classList.toggle('few', !!b.dataset.f);
});

/* ---------- forms ---------- */
const valid = f => {
  const k = f.dataset.req, i = $('input,textarea', f);
  const ok = k === 'pick' ? !!$('input:checked', f) : k === 'check' ? i.checked : k === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value.trim()) : !!i.value.trim();
  $('.err', f).hidden = ok; f.classList.toggle('bad', !ok);
  $$('input,textarea', f).forEach(x => ok ? x.removeAttribute('aria-invalid') : x.setAttribute('aria-invalid', 'true'));
  return ok;
};
const check = box => { const bad = $$('[data-req]', box).filter(f => !valid(f)); if (bad[0]) $('input,textarea', bad[0]).focus(); return !bad.length };
$$('form').forEach(form => {
  const steps = $$('.form__step', form), nav = $$('.form__nav li', form), act = $('.form__act', form), done = $('.form__done', form);
  const back = $('[data-back]', form), next = $('[data-next]', form), send = $('[data-send]', form), live = $('[data-live]', form), multi = 'steps' in form.dataset;
  let n = 0;
  const show = (k, focus) => {
    n = k; steps.forEach((s, i) => s.hidden = i !== k); nav.forEach((l, i) => l.classList.toggle('on', i <= k));
    back.hidden = !k; next.hidden = k === steps.length - 1; send.hidden = k !== steps.length - 1;
    live.textContent = `${live.dataset.step} ${k + 1} ${live.dataset.of} ${steps.length}: ${nav[k].textContent}`;
    if (focus) { $('input,textarea', steps[k]).focus({ preventScroll: true }); if (form.getBoundingClientRect().top < 0) form.scrollIntoView() }
  };
  if (multi) { form.classList.add('js-steps'); show(0); back.onclick = () => show(n - 1, true); next.onclick = () => check(steps[n]) && show(n + 1, true) }
  form.addEventListener('input', e => { const f = e.target.closest('.bad'); if (f) valid(f) });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (multi && n < steps.length - 1) return next.click();
    if (!check(steps[multi ? n : 0])) return;
    steps.forEach(s => s.hidden = true); act.hidden = true; if (nav[0]) nav[0].parentNode.hidden = true;
    done.hidden = false; done.focus({ preventScroll: true }); form.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  });
  $('[data-again]', form).onclick = () => { form.reset(); done.hidden = true; act.hidden = false; if (nav[0]) nav[0].parentNode.hidden = false; multi ? show(0, true) : (steps[0].hidden = false, $('input', form).focus()) };
});
/* press room: the button fills in the request */
$$('a[data-need]').forEach(a => a.addEventListener('click', () => {
  const f = $('#request');
  for (const k of ['need', 'brand']) { const i = $(`[name=${k}][value=${a.dataset[k]}]`, f); i.checked = true; i.dispatchEvent(new Event('input', { bubbles: true })) }
  setTimeout(() => $('[name=title]', f).focus({ preventScroll: true }), 50);
}));

/* ---------- local time in the footer ---------- */
const ck = $('.clock');
if (ck) { const t = () => ck.textContent = ck.dataset.label + ' ' + new Date().toLocaleTimeString('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit' }); t(); setInterval(t, 20000) }
})();
