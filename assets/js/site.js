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

/* ---------- silk (WebGL), runs only while visible ---------- */
function makeSilk(cv){
  const gl=cv.getContext('webgl',{antialias:false,alpha:false});
  const off={start(){},stop(){}};
  if(!gl){document.documentElement.classList.add('no-gl');return off}
  const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs=`precision highp float;
  uniform vec2 r;uniform float t;uniform vec2 m;
  float H(vec2 p){
    vec2 d1=normalize(vec2(1.,.62)),d2=normalize(vec2(.75,-.45));
    float w=.55*sin(p.y*.9+t*.10)+.35*sin(p.x*.7-t*.08);
    float a=dot(p,d1)+w;
    float s=.70*sin(a*2.05+t*.17);
    s+=.32*sin(a*3.8-t*.12+1.1*sin(dot(p,d2)*1.3+t*.09));
    s+=.09*sin(dot(p,d2)*2.3+a*.6+t*.14);
    return s;
  }
  float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
  void main(){
    vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;
    vec2 p=uv*2.1+vec2(0.,.15);
    float e=.004;
    float dx=(H(p+vec2(e,0.))-H(p-vec2(e,0.)))/(2.*e);
    float dy=(H(p+vec2(0.,e))-H(p-vec2(0.,e)))/(2.*e);
    vec3 n=normalize(vec3(-dx*.72,-dy*.72,1.));
    vec3 L=normalize(vec3(-.35+m.x*.5,.55+m.y*.35,.9));
    vec3 Hh=normalize(L+vec3(0.,0.,1.));
    float nh=max(dot(n,Hh),0.);
    float diff=max(dot(n,L),0.);
    float sheen=pow(nh,12.)*.20+pow(nh,55.)*.42+pow(nh,220.)*.28;
    float fres=pow(1.-max(n.z,0.),2.);
    vec3 base=vec3(.040,.036,.036);
    vec3 hl=vec3(.88,.84,.80);
    vec3 col=base*(.35+diff*.9)+hl*sheen;
    col+=vec3(.26,.05,.10)*fres*.32*(1.-diff);   /* cherry in the deep folds */
    col+=vec3(.36,.48,.62)*pow(nh,30.)*.10;      /* cool blue sheen */
    float v=smoothstep(1.35,.15,length(uv*vec2(.75,1.05)));
    col*=mix(.35,1.,v);
    col+=(hash(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;
    gl_FragColor=vec4(max(col,0.),1.);
  }`;
  const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);return s};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){document.documentElement.classList.add('no-gl');return off}
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const uR=gl.getUniformLocation(pr,'r'),uT=gl.getUniformLocation(pr,'t'),uM=gl.getUniformLocation(pr,'m');
  let raf=0,run=false,t0=performance.now(),mx=0,my=0,tx=0,ty=0;
  const size=()=>{const d=Math.min(devicePixelRatio||1,1.5)*(innerWidth<720?.75:1);cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);gl.viewport(0,0,cv.width,cv.height)};
  size();addEventListener('resize',size);
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=-(e.clientY/innerHeight-.5)},{passive:true});
  const frame=now=>{mx=lerp(mx,tx,.04);my=lerp(my,ty,.04);
    gl.uniform2f(uR,cv.width,cv.height);gl.uniform1f(uT,reduce?8.:(now-t0)/1000+8.);gl.uniform2f(uM,mx,my);
    gl.drawArrays(gl.TRIANGLES,0,3);if(run&&!reduce)raf=requestAnimationFrame(frame)};
  return {start(){if(run)return;run=true;raf=requestAnimationFrame(frame)},stop(){run=false;cancelAnimationFrame(raf)}};
}
$$('canvas.silk').forEach(c => {
  const silk = makeSilk(c);
  new IntersectionObserver(([e]) => e.isIntersecting ? silk.start() : silk.stop()).observe(c);
});

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv,.lines').forEach(e => io.observe(e));

/* ---------- the season, drawn stroke by stroke ---------- */
const sk = $('.sk');
let sketch = null;
if (sk && !reduce) {
  const items = $$('li', sk);
  const load = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    load.disconnect();
    let pen;
    try { pen = await (await fetch(document.body.dataset.root + 'assets/js/pen.json')).json() } catch (err) { return }
    const pens = items.map(li => {
      const c = $('canvas', li), d = pen[c.dataset.pen], total = d.s.reduce((n, s) => n + s.length / 2, 0);
      return { li, c, d, total, last: -1 };
    });
    const draw = (o, f) => {
      const k = Math.min(devicePixelRatio || 1, 2), h = o.c.clientHeight, w = o.c.clientWidth;
      if (o.c.width !== Math.round(w * k)) { o.c.width = Math.round(w * k); o.c.height = Math.round(h * k); o.last = -1 }
      let left = Math.round(o.total * f);
      if (left === o.last) return; o.last = left;
      const g = o.c.getContext('2d'), z = o.c.height / o.d.h;
      g.clearRect(0, 0, o.c.width, o.c.height);
      g.lineWidth = 1.3 * z; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#22344D';
      g.beginPath();
      for (const s of o.d.s) {
        if (left <= 0) break;
        g.moveTo(s[0] * z, s[1] * z);
        for (let i = 2; i < s.length && --left > 0; i += 2) g.lineTo(s[i] * z, s[i + 1] * z);
        left--;
      }
      g.stroke();
    };
    sk.classList.add('live');
    sketch = () => {
      const r = sk.getBoundingClientRect();
      if (r.top > innerHeight || r.bottom < 0) return;
      const p = clamp(-r.top / (r.height - innerHeight)) * pens.length, n = Math.min(pens.length - 1, Math.floor(p));
      pens.forEach((o, i) => {
        o.li.classList.toggle('on', i === n);
        if (i === n) { const f = clamp((p - i) / .62 + .06); draw(o, f); o.li.classList.toggle('full', f >= 1) }
      });
    };
    tick();
  }, { rootMargin: '150% 0px' });
  load.observe(sk);
}

/* ---------- scroll: progress of blocks, header theme ---------- */
const hd = $('#hd'), prog = reduce ? [] : $$('[data-p]'), themed = $$('main [data-theme], .ft');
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
  if (sketch) sketch();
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

/* ---------- film ---------- */
const film = $('#film');
if (film) {
  const v = $('video', film), s = $('.film__s', film);
  $('#filmOpen').addEventListener('click', () => { film.showModal(); v.currentTime = 0; v.play().catch(() => {}) });
  $('.film__x', film).addEventListener('click', () => film.close());
  film.addEventListener('close', () => v.pause());
  v.addEventListener('ended', () => film.close());
  s.addEventListener('click', () => { v.muted = !v.muted; s.textContent = v.muted ? s.dataset.on : s.dataset.off });
}

/* ---------- services: photograph beside the pointer ---------- */
const peek = $('.svc__peek');
if (peek && matchMedia('(hover:hover)').matches) {
  const im = $('img', peek); let x = 0, y = 0, tx = 0, ty = 0, on = false, raf = 0;
  const move = () => { x = lerp(x, tx, reduce ? 1 : .14); y = lerp(y, ty, reduce ? 1 : .14); peek.style.transform = `translate(${x}px,${y}px)`; raf = on || Math.abs(x - tx) > .5 ? requestAnimationFrame(move) : 0 };
  const list = $('.svc ul');
  list.addEventListener('pointermove', e => {
    tx = Math.min(e.clientX + 28, innerWidth - peek.offsetWidth - 16); ty = clamp(e.clientY - peek.offsetHeight / 2, 16, innerHeight - peek.offsetHeight - 16);
    const a = e.target.closest('a'); if (a && im.getAttribute('src') !== a.dataset.img) im.src = a.dataset.img;
    if (!on) { on = true; x = tx; y = ty; peek.classList.add('on'); if (!raf) move() }
  });
  const off = () => { on = false; peek.classList.remove('on') };
  list.addEventListener('pointerleave', off); addEventListener('scroll', off, { passive: true });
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
