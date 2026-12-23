// Builds the static site. The site is in English; old Russian addresses in /ru lead to the English pages.
// Run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as C from './src/content.mjs';
import { projectBody } from './src/project.mjs';

const root = path.dirname(new URL(import.meta.url).pathname);
const SITE = 'https://sgoryanskya.github.io/design-goria_v2/';
const mark = fs.readFileSync(path.join(root, 'src/wordmark.svg.txt'), 'utf8');
const size = JSON.parse(fs.readFileSync(path.join(root, 'src/sizes.json'), 'utf8'));

const page = (L, file, body, { title, desc, theme = 'light', active = '', cls = '', loader = false, only = false }) => {
  const t = p => p[L];
  const up = L ? '../' : '';
  const lang = only === 'ru' ? 'ru' : 'en';
  const link = (id) => id + '.html';
  const navLinks = C.nav.map(([id, n]) => `<a href="${link(id)}"${id === active ? ' aria-current="page"' : ''}>${t(n)}</a>`).join('');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="${SITE}assets/img/p-tag.webp">
<meta name="theme-color" content="${theme === 'dark' ? '#0B0A0A' : '#F4F0EA'}">
<link rel="icon" href="${up}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${up}assets/fonts/playfair-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}assets/css/site.css">
<script>document.documentElement.classList.add('js');${loader ? `try{if(!sessionStorage.goria&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!location.hash)document.documentElement.classList.add('ld')}catch(e){}` : ''}</script>
</head>
<body class="${cls}" data-root="${up}">
<svg width="0" height="0" class="defs" aria-hidden="true"><symbol id="gw" viewBox="-30 240 2041 666">${mark}</symbol></svg>
<a class="skip" href="#main">${t(C.ui.skip)}</a>
${loader ? `<div class="loader" id="loader" aria-hidden="true"><div class="loader__row"><span>${t(C.ui.house)}</span><svg class="gw"><use href="#gw"/></svg><span>fashion PR</span></div><i class="loader__line"></i></div>` : ''}
<header class="hd" id="hd" data-theme="${theme}">
  <nav class="hd__nav" aria-label="${['Main', 'Основное меню'][L]}">${navLinks}</nav>
  <button class="hd__menu" id="menuBtn" type="button" aria-expanded="false" aria-controls="menu"><i aria-hidden="true"></i><span data-open="${t(C.ui.menu)}" data-close="${t(C.ui.close)}">${t(C.ui.menu)}</span></button>
  <a class="hd__logo" href="index.html" aria-label="Goria"><svg class="gw" viewBox="-30 240 2041 666" aria-hidden="true"><use href="#gw"/></svg></a>
  <div class="hd__end"><a class="hd__cta" href="contacts.html#brief">${t(C.ui.cta)}</a></div>
</header>
<div class="menu" id="menu" hidden><nav aria-label="${t(C.ui.menu)}">${navLinks}</nav><p><a href="mailto:hello@goria.agency">hello@goria.agency</a><a href="contacts.html#brief">${t(C.ui.cta)}</a></p></div>
<main id="main">
${body}
</main>
<footer class="ft" data-theme="dark">
  <div class="ft__cols">
    <div><h2>${t(C.nav[0][1])}</h2>${C.nav.slice(0, 4).map(([id, n]) => `<a href="${link(id)}">${t(n)}</a>`).join('')}</div>
    <div><h2>${t(C.ui.brands)}</h2><a href="mailto:hello@goria.agency">hello@goria.agency</a><a href="contacts.html#brief">${t(C.ui.cta)}</a></div>
    <div><h2>${t(C.ui.pressSamples)}</h2><a href="mailto:press@goria.agency">press@goria.agency</a><a href="press.html#request">${t(C.press.sampleBtn)}</a></div>
    <div><h2>${t(C.ui.showroom)}</h2><p>${t(C.ui.address)}</p><p class="clock" data-label="${['Moscow', 'Москва'][L]}"></p></div>
  </div>
  <a class="ft__mark" href="#main" aria-label="${t(C.ui.top)}"><svg class="gw" viewBox="-30 240 2041 666" aria-hidden="true"><use href="#gw"/></svg></a>
  <div class="ft__legal"><span>© 2026 GORIA</span><span>${t(C.ui.legal)}</span><a href="project.html" hreflang="ru">${t(C.ui.aboutProject)}</a></div>
</footer>
<script src="${up}assets/js/site.js" defer></script>
</body>
</html>
`;
};

const make = L => {
  const t = p => p[L];
  const up = L ? '../' : '';
  // *word* -> script accent, | -> separate line
  const h = s => s.replace(/\*(.+?)\*/g, '<em class="scr">$1</em>');
  const lines = s => `<span class="lines">${s.split('|').map(x => `<span class="ln"><span>${h(x)}</span></span>`).join(' ')}</span>`;
  const img = (n, sizes = '50vw', o = {}) => {
    const [w, hh] = size[n], [mw] = size[n + '-m'];
    return `<img src="${up}assets/img/${n}.webp" srcset="${up}assets/img/${n}-m.webp ${mw}w, ${up}assets/img/${n}.webp ${w}w" sizes="${sizes}" width="${w}" height="${hh}" alt="${o.alt === '' ? '' : t(C.alts[n])}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
  };
  const cs = id => C.cases.find(c => c.id === id);
  const sv = id => C.services.find(s => s.id === id);
  const more = (href, txt) => `<a class="more" href="${href}">${txt}</a>`;

  const chips = (name, legend, opts, o = {}) => `<fieldset class="f chips" data-req="pick"><legend>${t(legend)}</legend><div>${opts.map((v, i) => `<label><input type="radio" name="${name}" value="${o.vals ? o.vals[i] : v[0]}"><span>${t(v)}</span></label>`).join('')}</div><p class="err" hidden>${t(C.form.errPick)}</p></fieldset>`;
  const field = (name, label, o = {}) => {
    const id = 'f-' + name, a = `id="${id}" name="${name}" aria-describedby="${id}-e"${o.opt ? '' : ' required'}${o.ph ? ` placeholder="${o.ph}"` : ''}${o.ac ? ` autocomplete="${o.ac}"` : ''}`;
    return `<div class="f"${o.opt ? '' : ` data-req="${o.type === 'email' ? 'email' : 'text'}"`}><label for="${id}">${t(label)}${o.opt ? ` <small>${t(C.form.optional)}</small>` : ''}</label>${o.area ? `<textarea ${a} rows="3"></textarea>` : `<input type="${o.type || 'text'}" ${a}>`}<p class="err" id="${id}-e" hidden>${t(o.type === 'email' ? C.form.errEmail : C.form.errReq)}</p></div>`;
  };
  const consent = `<div class="f consent" data-req="check"><label><input type="checkbox" name="consent" required><span>${t(C.form.consent)}</span></label><p class="err" hidden>${t(C.form.errConsent)}</p></div>`;
  const done = msg => `<div class="form__done" tabindex="-1" hidden><h3>${h(t(C.form.doneH))}</h3><p>${t(msg)}</p><p class="note">${t(C.form.doneNote)}</p><button type="button" class="more" data-again>${t(C.form.again)}</button></div>`;

  const brief = `<form class="form" id="brief" data-steps novalidate aria-label="${t(C.form.send)}">
    <ol class="form__nav" aria-hidden="true">${C.form.steps.map(s => `<li>${t(s)}</li>`).join('')}</ol>
    <p class="sr" aria-live="polite" data-live data-step="${t(C.form.step)}" data-of="${t(C.form.of)}"></p>
    <section class="form__step">${field('brand', C.form.brand, { ac: 'organization' })}${chips('segment', C.form.segment, C.form.segments)}${field('link', C.form.link, { opt: 1, ph: t(C.form.linkPh) })}</section>
    <section class="form__step">${field('task', C.form.task, { area: 1 })}${chips('budget', C.form.budget, C.form.budgets)}${chips('when', C.form.when, C.form.whens)}</section>
    <section class="form__step">${field('name', C.form.name, { ac: 'name' })}${field('email', C.form.email, { type: 'email', ac: 'email' })}${consent}</section>
    <div class="form__act"><button type="button" class="more" data-back hidden>${t(C.form.back)}</button><button type="button" class="btn" data-next>${t(C.form.next)}</button><button type="submit" class="btn" data-send>${t(C.form.send)}</button></div>
    ${done(C.form.done)}
  </form>`;

  const request = `<form class="form" id="request" novalidate aria-label="${t(C.form.sendReq)}">
    <section class="form__step">${chips('need', C.form.need, C.form.needs, { vals: ['lookbook', 'samples', 'interview'] })}
    <fieldset class="f chips" data-req="pick"><legend>${t(['Brand', 'Бренд'])}</legend><div>${C.cases.map(c => `<label><input type="radio" name="brand" value="${c.id}"><span>${c.name}</span></label>`).join('')}</div><p class="err" hidden>${t(C.form.errPick)}</p></fieldset>
    ${field('title', C.form.title)}${field('date', C.form.date, { type: 'date', opt: 1 })}${field('name', C.form.name, { ac: 'name' })}${field('email', C.form.email, { type: 'email', ac: 'email' })}${consent}</section>
    <div class="form__act"><button type="submit" class="btn" data-send>${t(C.form.sendReq)}</button></div>
    ${done(C.form.doneReq)}
  </form>`;

  const briefSection = `<section class="brief" data-theme="dark" aria-labelledby="brief-t"><canvas class="silk" aria-hidden="true"></canvas>
  <div class="brief__in"><div class="brief__txt rv"><h2 class="h1" id="brief-t">${h(t(C.home.briefTitle))}</h2><p>${t(C.home.briefText)}</p></div>${brief}</div></section>`;

  const head = (o) => `<section class="ph" data-theme="light"><h1 class="h0">${lines(t(o.h))}</h1>${o.lead ? `<p class="lead rv">${t(o.lead)}</p>` : ''}</section>`;

  const out = {};

  // ---------- home
  out['index.html'] = page(L, 'index.html', `
<section class="cover" id="top" data-theme="dark"><div class="cover__pin">
  <canvas class="silk" data-tone="1" aria-hidden="true"></canvas>
  <h1 class="cover__mark"><span class="sr">GORIA</span><svg class="gw" viewBox="-30 240 2041 666" aria-hidden="true"><use href="#gw"/></svg></h1>
  <div class="cover__m">${img('cover-model', '(max-width:760px) 130vw, 1100px', { eager: 1 })}</div>
  <div class="cover__a"><p class="cover__s">${t(C.ui.slogan).replace(/\*/g, '')}</p><p>${t(C.ui.descriptor)}</p><div class="cover__r"><a class="btn btn--line" href="contacts.html#brief">${t(C.ui.cta)}</a><button class="filmcard" type="button" data-film><video data-loop="loop" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video><span>${t(C.ui.filmOpen)}</span></button></div></div>
  <div class="cover__b">${[0, 2, 3].map(i => C.cases[i]).map(c => `<a href="case-${c.id}.html"><b>${c.name}</b><span>${t(c.line)}</span></a>`).join('')}<p>${t(C.home.onCover)}</p></div>
</div></section>
<dialog class="film" id="film" aria-label="${t(C.ui.filmOpen)}"><video playsinline preload="none"></video><button type="button" class="film__x">${t(C.ui.close)}</button><button type="button" class="film__s" data-on="${t(C.ui.soundOn)}" data-off="${t(C.ui.soundOff)}">${t(C.ui.soundOff)}</button><i aria-hidden="true"></i></dialog>

<section class="letter" data-theme="light" id="agency" aria-labelledby="let-t"><figure>${img('f-mirror', '(max-width:760px) 100vw, 50vw')}</figure>
  <div class="letter__t"><h2 class="h1" id="let-t">${h(t(C.home.letterH))}</h2><div class="cols">${C.home.letter.map((x, i) => `<p${i ? '' : ' class="cap"'}>${t(x)}</p>`).join('')}</div><p class="sign"><b>${t(C.founder.name)}</b><span>${t(C.founder.role)}</span></p></div></section>

<section class="intro" data-theme="light">
  <h2 class="h1 intro__t">${lines(t(C.home.big))}</h2>
  <div class="trio" data-p><figure>${img('versta-bag', '34vw')}</figure><figure>${img('dym-still', '45vw')}</figure><figure>${img('sama-seam', '34vw')}</figure></div>
</section>

<section class="scenes" id="cases" aria-label="${t(C.nav[2][1])}">
${C.cases.map((c, i) => `  <article class="scene k${i + 1}" data-theme="${['dark', 'light', 'dark', 'light'][i]}"><a href="case-${c.id}.html"><figure>${img(c.cover, '(max-width:760px) 100vw, 50vw')}</figure><div class="scene__t"><p class="scene__f"><span>${t(c.kind)}</span><span>${t(c.season)}</span></p><h2>${c.name}</h2><p class="scene__l">${t(c.line)}</p><div class="cols"><p class="cap">${t(c.task)}</p></div><span class="more">${t(C.ui.readCase)}</span></div></a></article>`).join('\n')}
</section>

<section class="sk" id="season" data-theme="light" aria-labelledby="sk-t"><div class="sk__pin"><div class="sk__track" tabindex="0" role="group" aria-labelledby="sk-t">
  <h2 class="h1 sk__h" id="sk-t">${h(t(C.home.sketchTitle))}</h2>
  <ul>${C.figures.map(([k, n, l]) => `<li><span class="sk__d" style="--r:${(size[k][0] / size[k][1]).toFixed(3)}"><img src="${up}assets/img/${k}.webp" alt="" loading="lazy" width="${size[k][0]}" height="${size[k][1]}"><canvas data-pen="${k}" aria-hidden="true"></canvas></span><b>${n}</b><span class="sk__l">${t(l)}</span></li>`).join('')}</ul>
</div></div></section>

<section class="reel" data-theme="light"><button type="button" data-film data-p aria-label="${t(C.ui.filmOpen)}"><video data-loop="loop" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video><span class="reel__p" aria-hidden="true"><i class="play"></i></span><span class="reel__t" aria-hidden="true"><b>${h(t(C.home.filmTitle))}</b><span>${t(C.home.filmLen)}</span></span></button></section>

<section class="svc" id="services" data-theme="light" aria-labelledby="svc-t">
  <div class="svc__p" aria-hidden="true">${C.services.map((s, i) => img(s.img, '(max-width:760px) 86vw, 42vw', { alt: '' }).replace('<img ', `<img ${i ? '' : 'class="on" '}`)).join('')}</div>
  <div class="svc__c"><h2 class="h1" id="svc-t">${h(t(C.home.servicesTitle))}</h2><p>${t(C.home.servicesText)}</p>
  <ul>${C.services.map(s => `<li><a href="services.html#${s.id}"><h3>${t(s.name)}</h3><p>${t(s.short)}</p></a></li>`).join('')}</ul></div>
</section>

<section class="tiles" data-theme="dark" aria-label="${t(C.founder.name)}">
  <figure class="tile tile--a">${img('p-founder', '(max-width:760px) 100vw, 50vw')}<blockquote><p>${['“', '«'][L]}${t(C.home.quote)}${['”', '»'][L]}</p><footer><cite class="scr">${t(C.founder.name)}</cite><span>${t(C.founder.role)}</span></footer></blockquote></figure>
  <a class="tile tile--b" href="agency.html#values">${img('p-jackets', '(max-width:760px) 100vw, 50vw')}<p class="tile__q">${t(C.home.tasteTile)}</p><span class="more">${t(C.nav[0][1])}</span></a>
  <a class="tile tile--c" href="press.html">${img('table', '(max-width:760px) 100vw, 50vw')}<h2 class="tile__q">${h(t(C.home.pressTitle))}</h2><span class="more">${t(C.home.pressCta)}</span></a>
</section>

<section class="media" data-theme="light" aria-labelledby="m-t"><h2 id="m-t">${t(C.home.mediaTitle)}</h2><ul>${C.media.map((m, i) => `<li class="m${i + 1}" lang="fr">${m}</li>`).join('')}</ul></section>
${briefSection}`, { title: t(C.home.title), desc: t(C.home.desc), theme: 'dark', cls: 'home', loader: true });

  // ---------- agency
  const A = C.agency;
  out['agency.html'] = page(L, 'agency.html', `${head(A)}
<section class="wide" data-theme="dark" data-p>${img('p-atelier', '100vw', { eager: 1 })}</section>
<section class="split" data-theme="light"><div class="rv"><h2 class="h1">${h(t(A.legendH))}</h2></div><p class="body rv">${t(A.legend)}</p><figure class="rv">${img('p-tag', '(max-width:760px) 100vw, 60vw')}</figure></section>
<section class="duo" data-theme="light"><figure class="rv">${img('f-chair', '(max-width:760px) 88vw, 58vw')}</figure><figure class="rv">${img('p-top', '(max-width:760px) 62vw, 32vw')}</figure></section>
<section class="vals" id="values" data-theme="dark"><h2 class="h1 rv">${h(t(A.valuesH))}</h2><dl>${A.values.map(([a, b]) => `<div class="rv"><dt>${t(a)}</dt><dd>${t(b)}</dd></div>`).join('')}</dl></section>
<section class="team" data-theme="light"><figure class="rv">${img('f-wall', '(max-width:760px) 100vw, 40vw')}</figure><div><h2 class="h1 rv">${t(C.founder.name)}</h2><p class="body rv">${t(C.founder.bio)}</p><h3 class="team__h rv">${h(t(A.teamH)).replace(/<\/?em[^>]*>/g, '')}</h3><ul>${A.team.slice(1).map(([a, b]) => `<li class="rv"><b>${t(a)}</b><span>${t(b)}</span></li>`).join('')}</ul></div></section>
${briefSection}`, { title: t(A.title), desc: t(A.desc), active: 'agency' });

  // ---------- services
  const S = C.servicesPage;
  out['services.html'] = page(L, 'services.html', `${head(S)}
<div class="srvs" data-theme="light">${C.services.map(s => `<section class="srv" id="${s.id}"><figure class="rv">${img(s.img, '(max-width:760px) 100vw, 42vw')}</figure><div class="srv__t rv"><h2 class="h1">${t(s.name)}</h2><dl><div><dt>${t(S.what)}</dt><dd>${t(s.what)}</dd></div><div><dt>${t(S.get)}</dt><dd>${t(s.get)}</dd></div><div><dt>${t(S.example)}</dt><dd>${s.case ? `${t(cs(s.case).line)}<br><a class="more" style="margin-top:14px" href="case-${s.case}.html">${cs(s.case).name}</a>` : t(s.note)}</dd></div></dl></div></section>`).join('')}</div>
${briefSection}`, { title: t(S.title), desc: t(S.desc), active: 'services' });

  // ---------- cases
  const P = C.casesPage;
  const used = C.services.filter(s => C.cases.some(c => c.tags.includes(s.id)));
  out['cases.html'] = page(L, 'cases.html', `${head(P)}
<section class="cs" data-theme="light"><div class="filter" role="group" aria-label="${t(P.filter)}"><button type="button" aria-pressed="true" data-f="">${t(P.all)}</button>${used.map(s => `<button type="button" aria-pressed="false" data-f="${s.id}">${t(s.name)}</button>`).join('')}</div>
<ul class="grid">${C.cases.map(c => `<li data-tags="${c.tags.join(' ')}"><a href="case-${c.id}.html"><figure>${img(c.cover, '(max-width:760px) 100vw, 46vw')}</figure><h2>${c.name}</h2><p>${t(c.line)}</p><span>${t(c.kind)}, ${t(c.season).toLowerCase()}</span></a></li>`).join('')}</ul></section>
${briefSection}`, { title: t(P.title), desc: t(P.desc), active: 'cases' });

  C.cases.forEach((c, i) => {
    const n = C.cases[(i + 1) % C.cases.length], tone = ['dark', 'light', 'dark', 'light'][i];
    out[`case-${c.id}.html`] = page(L, `case-${c.id}.html`, `
<section class="ch k${i + 1}" data-theme="${tone}"><div class="ch__t"><h1>${c.name}</h1><p class="lead">${t(c.line)}</p><dl><div><dt>${t(c.kind)}</dt><dd>${t(c.season)}</dd></div><div><dt>${t(C.nav[1][1])}</dt><dd>${c.tags.map(x => `<a href="services.html#${x}">${t(sv(x).name)}</a>`).join('')}</dd></div></dl></div><figure>${img(c.cover, '(max-width:760px) 100vw, 44vw', { eager: 1 })}</figure></section>
<section class="work" data-theme="light"><div><h2>${t(C.ui.task)}</h2><p class="body rv">${t(c.task)}</p></div><div><h2>${t(C.ui.solution)}</h2><ol>${c.steps.map(s => `<li class="rv">${t(s)}</li>`).join('')}</ol></div></section>
<section class="wide" data-theme="${c.wideTone || 'dark'}" data-p>${img(c.wide, '100vw')}</section>
<section class="mag" data-theme="dark" aria-labelledby="res"><div class="mag__b" data-p><article class="mag__l"><header><span>${t(c.kind)}</span><span>${t(c.season)}</span></header><h2 id="res">${t(C.ui.result)}</h2><blockquote><p>${['“', '«'][L]}${t(c.quote)}${['”', '»'][L]}</p><footer>${t(c.author)}</footer></blockquote><dl>${c.nums.map(([a, b]) => `<div><dt>${a}</dt><dd>${t(b)}</dd></div>`).join('')}</dl></article><figure class="mag__r">${img(c.page, '(max-width:760px) 100vw, 45vw')}</figure></div></section>
<section class="gal" data-theme="light">${c.gallery.map((g, k) => `<figure class="rv">${img(g, '(max-width:760px) 88vw, 46vw')}<figcaption>${t(C.alts[g])}</figcaption></figure>`).join('')}</section>
<a class="next" href="case-${n.id}.html" data-theme="dark">${img(n.wide, '100vw', { alt: '' })}<span>${t(C.ui.nextCase)}</span><b>${n.name}</b></a>`,
      { title: `${c.name} · GORIA`, desc: t(c.line), active: 'cases', theme: tone });
  });

  // ---------- press room
  const R = C.press;
  const fmt = d => new Date(d + 'T12:00:00Z').toLocaleDateString(['en-GB', 'ru-RU'][L], { day: 'numeric', month: 'long', year: 'numeric' });
  out['press.html'] = page(L, 'press.html', `${head(R)}
<section class="look" data-theme="light"><h2 class="h2">${t(R.lookH)}</h2><ul>${C.cases.map(c => `<li class="rv"><figure>${img(c.cover, '(max-width:760px) 46vw, 23vw')}</figure><h3>${c.name}</h3><p>${t(c.season)}</p><a class="more" href="#request" data-need="lookbook" data-brand="${c.id}" aria-label="${t(R.lookBtn)}: ${c.name}">${t(C.home.look)}</a><a class="more" href="#request" data-need="samples" data-brand="${c.id}" aria-label="${t(R.sampleBtn)}: ${c.name}">${t(C.home.samples)}</a></li>`).join('')}</ul></section>
<section class="rel" data-theme="light"><h2 class="h2">${t(R.releasesH)}</h2><div>${R.releases.map(r => `<details><summary><time datetime="${r.date}">${fmt(r.date)}</time><span>${t(r.t)}</span></summary><div class="rel__b"><p>${t(r.b)}</p>${more(`case-${r.brand}.html`, cs(r.brand).name)}</div></details>`).join('')}</div></section>
<section class="brief" data-theme="dark"><canvas class="silk" aria-hidden="true"></canvas><div class="brief__in"><div class="brief__txt rv"><h2 class="h1">${h(t(R.formH))}</h2><p><b>${t(R.manager)}</b>, ${t(R.managerH)}</p><p>${t(R.managerText)}</p><p><a class="more" href="mailto:press@goria.agency">press@goria.agency</a></p></div>${request}</div></section>`,
    { title: t(R.title), desc: t(R.desc), active: 'press' });

  // ---------- contacts
  const K = C.contacts;
  out['contacts.html'] = page(L, 'contacts.html', `<section class="brief brief--page" data-theme="dark"><canvas class="silk" aria-hidden="true"></canvas><div class="brief__in"><div class="brief__txt"><h1 class="h1">${h(t(K.h))}</h1><p>${t(K.lead)}</p>
<dl><div><dt>${t(C.ui.brands)}</dt><dd><a href="mailto:hello@goria.agency">hello@goria.agency</a></dd></div><div><dt>${t(C.ui.pressSamples)}</dt><dd><a href="mailto:press@goria.agency">press@goria.agency</a></dd></div><div><dt>Telegram</dt><dd>@goria_pr</dd></div><div><dt>${t(C.ui.showroom)}</dt><dd>${t(C.ui.address)}</dd></div><div><dt>${t(C.ui.talents)}</dt><dd>${t(K.partners)}</dd></div></dl></div>${brief}</div></section>`,
    { title: t(K.title), desc: t(K.desc), theme: 'dark', active: 'contacts' });

  return out;
};

for (const [f, html] of Object.entries(make(0))) fs.writeFileSync(path.join(root, f), html);
for (const f of fs.readdirSync(path.join(root, 'ru'))) fs.writeFileSync(path.join(root, 'ru', f), `<!doctype html><html lang="en"><meta charset="utf-8"><title>GORIA</title><link rel="canonical" href="${SITE}${f}"><meta http-equiv="refresh" content="0; url=../${f}"><script>location.replace('../${f}' + location.hash)</script><a href="../${f}">GORIA</a></html>\n`);
const mk = { h: s => s.replace(/\*(.+?)\*/g, '<em class="scr">$1</em>') };
// The project page is written in Russian for the examiner.
fs.writeFileSync(path.join(root, 'project.html'),
  page(0, 'project.html', projectBody(C, mk), { title: 'О проекте · GORIA', desc: 'Учебный кейс Софьи Горянской: задача, референсы, структура, сценарии и UI-кит.', cls: 'proj', only: 'ru' }));
fs.writeFileSync(path.join(root, '404.html'),
  page(0, '404.html', `<section class="ph ph--404" data-theme="light"><h1 class="h0">This page is <em class="scr">out of print</em></h1><p class="lead">The address may be old, or there may be a typo in it.</p><p><a class="btn" href="index.html">GORIA</a></p></section>`, { title: '404 · GORIA', desc: '404', only: true })
    .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/design-goria_v2/">').replace('href="#main"', 'href="/design-goria_v2/"'));
console.log('built');
