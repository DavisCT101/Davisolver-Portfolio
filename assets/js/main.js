/*=============== HELPERS ===============*/
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s)
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const safeUrl = u => /^(https?:\/\/|#|\/|[\w.\-\/ ]+$)/i.test(String(u || '').trim()) ? esc(String(u).trim()) : '#'
const pad = n => String(n).padStart(2, '0')

/*=============== SHOW & CLOSE MENU ===============*/
const navMenu = $('#nav-menu')
$('#nav-toggle')?.addEventListener('click', () => navMenu.classList.add('show-menu'))
$('#nav-close')?.addEventListener('click', () => navMenu.classList.remove('show-menu'))
$$('.nav__link, .nav__contact').forEach(n => n.addEventListener('click', () => navMenu.classList.remove('show-menu')))

/*=============== HOME TEXT CIRCULAR ===============*/
const homeText = $('#home-text')
if (homeText) {
  const letters = homeText.textContent.trim().split(''), angleStep = 360 / letters.length
  homeText.textContent = ''
  letters.forEach((char, i) => {
    const span = document.createElement('span')
    span.textContent = char
    span.style.transform = `rotate(${i * angleStep}deg)`
    homeText.appendChild(span)
  })
}

/*=============== HOME TYPED JS ===============*/
const startTyped = strings => window.Typed && new Typed('#home-typed', { strings, typeSpeed: 80, backSpeed: 30, backDelay: 2000, loop: true })

/*=============== CONTENT (edit these lists to change the site) ===============*/
/* "now" and "works" come from data.json, which admin.html edits. These are used if data.json can't be loaded. */
const DEFAULTS = {
  now: [{ t: 'Davisolver portfolio', d: 'Building my portfolio site with an admin panel.', s: 'In progress', p: 70, g: 'HTML, CSS, JavaScript' }],
  works: [{ t: 'Restaurant Website', d: 'Professional website for a company, using HTML, CSS, JavaScript, Figma, Database and others.', i: '', l: '#' }]
}
const SERVICES = [
  { icon: 'ri-code-box-line', t: 'Website Developer', d: 'I build fast, responsive websites for companies and clients, working on professional, high-quality projects.', tags: ['Web development', 'Web performance', 'Responsive design'] },
  { icon: 'ri-database-2-line', t: 'Backend Developer', d: 'Servers, databases and APIs that keep your product reliable as it grows.', tags: ['APIs', 'Database', 'Authentication'] },
  { icon: 'ri-pen-nib-line', t: 'Web Designer', d: 'Clean interfaces that look sharp and are easy for your customers to use.', tags: ['UI design', 'Figma', 'Branding'] },
  { icon: 'ri-search-eye-line', t: 'SEO Specialist', d: 'Helping your website get found, with better structure, speed and content.', tags: ['Basic SEO', 'Web performance', 'Analytics'] }
]
const SKILLS = [
  { icon: 'ri-layout-4-line', t: 'Frontend', items: [['ri-html5-fill', 'HTML'], ['ri-css3-fill', 'CSS'], ['ri-javascript-fill', 'JavaScript'], ['ri-reactjs-line', 'React'], ['ri-github-fill', 'GitHub']] },
  { icon: 'ri-server-line', t: 'Backend', items: [['ri-terminal-box-line', 'Python'], ['ri-nodejs-line', 'Node Js'], ['ri-database-2-line', 'SQL']] },
  { icon: 'ri-palette-line', t: 'Design', items: [['ri-pen-nib-line', 'Figma'], ['ri-image-edit-line', 'Photoshop'], ['ri-router-line', 'Networking']] }
]
const TESTIMONIALS = [
  { n: 'Sara Ther', q: 'This young man is very disciplined; he delivered a professional and high-quality project. He is always in contact and active regarding time. Good work.' },
  { n: 'Elemar Rice', q: 'This young man is very disciplined; he delivered a professional and high-quality project. He is always in contact and active regarding time. Good work.' },
  { n: 'Rita Trent', q: 'This young man is very disciplined; he delivered a professional and high-quality project. He is always in contact and active regarding time. Good work.' }
]

/*=============== RENDER SECTIONS ===============*/
const list = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean)
let ICONS = {}
function applyContent(d) {
  SKILLS.forEach(s => Array.isArray(s.items) && s.items.forEach(([ic, n]) => ICONS[n.toLowerCase()] = ic))
  Object.assign(ICONS, { cisco: 'ri-router-line', ensp: 'ri-node-tree', 'google stitch': 'ri-magic-line' })
  SKILLS.forEach(s => { if (Array.isArray(s.items)) s.items = s.items.map(i => i[1]).join(',') })
  SERVICES.forEach(s => s.tags = String(s.tags))
  for (const [to, from] of [[SERVICES, d.services], [SKILLS, d.skills], [TESTIMONIALS, d.testimonials]]) if (from) to.splice(0, to.length, ...from)
  const p = d.profile || {}, c = d.contact || {}
  const text = (sel, v) => { if (v && $(sel)) $(sel).textContent = v }
  text('.home__subtitle', p.intro); text('.home__description', p.desc); text('.about__title', p.aboutTitle); text('.about__data p', p.aboutText)
  if (p.headline) $('.home__title').firstChild.textContent = p.headline + ' '
  if (p.photo) $('.home__img').src = p.photo
  const card = (a, v, href) => { if (v && a) { a.querySelector('p').textContent = v; if (href) a.href = href } }
  card($('.contact__card[href^="mailto"]'), c.email, 'mailto:' + c.email)
  card($('.contact__card[href^="tel"]'), c.phone, 'tel:' + String(c.phone).replace(/\s/g, ''))
  card($$('.contact__card')[2], c.location)
  for (const n of ['Facebook', 'Instagram', 'LinkedIn', 'GitHub']) { const u = c[n.toLowerCase()]; if (u) $(`.footer__social [aria-label="${n}"]`).href = u }
  startTyped(list(p.roles || 'Network Engineer, Web Developer, SEO Specialist'))
  const certs = d.certificates || []
  $('#certificates').hidden = !certs.length
  $('#certs-list').innerHTML = certs.map(x => `<article class="cert__card card-bg">${x.i ? `<img src="${safeUrl(x.i)}" alt="${esc(x.t)}" onerror="this.remove()">` : ''}<h3>${esc(x.t)}</h3><p>${esc([x.issuer, x.date].filter(Boolean).join(', '))}</p>${x.l ? `<a href="${safeUrl(x.l)}" target="_blank" rel="noopener">View certificate</a>` : ''}</article>`).join('')
}

function renderStatic() {
  $('#services-list').innerHTML = SERVICES.map((s, i) => `
    <div class="services__item${i === 0 ? ' open' : ''}">
      <button class="services__header" aria-expanded="${i === 0}"><i class="${s.icon} services__icon"></i><h3 class="services__title">${esc(s.t)}</h3><span class="services__arrow"><i class="ri-arrow-down-s-line"></i></span></button>
      <div class="services__content"><div class="services__inner"><p>${esc(s.d)}</p><div class="tags">${list(s.tags).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></div></div>
    </div>`).join('')
  $$('.services__header').forEach(h => h.addEventListener('click', () => {   // opening one closes the others
    const item = h.parentElement, was = item.classList.contains('open')
    $$('.services__item').forEach(i => { i.classList.remove('open'); i.querySelector('.services__header').setAttribute('aria-expanded', 'false') })
    if (!was) { item.classList.add('open'); h.setAttribute('aria-expanded', 'true') }
  }))

  $('#skills-list').innerHTML = SKILLS.map(s => `
    <div class="skills__card"><h3 class="skills__title"><i class="${s.icon}"></i>${esc(s.t)}</h3>
    <ul class="skills__items">${list(s.items).map(n => `<li><i class="${ICONS[n.toLowerCase()] || 'ri-checkbox-circle-line'}"></i>${esc(n)}</li>`).join('')}</ul></div>`).join('')

  const cards = TESTIMONIALS.map(t => `
    <article class="testimonials__card"><div><div class="testimonials__rate">5.0 <span>★★★★★</span></div><p style="margin-top:1.25rem">“${esc(t.q)}”</p></div>
    <div class="testimonials__user"><span class="testimonials__avatar">${esc(t.n[0])}</span>${esc(t.n)}</div></article>`).join('')
  $('#testimonials-track').innerHTML = cards + cards + cards + cards   // duplicated so the loop never shows a gap
}

function renderData(d) {
  const works = (d.works && d.works.length ? d.works : DEFAULTS.works)
  $('#work-list').innerHTML = works.map((w, i) => `
    <article class="work__card card-bg swiper-slide">
      <div class="work__img">${w.i ? `<img src="${safeUrl(w.i)}" alt="${esc(w.t)}" loading="lazy" onerror="this.remove()">` : ''}<a href="${safeUrl(w.l)}" class="work__link" aria-label="Open ${esc(w.t)}"><i class="ri-arrow-right-up-line"></i></a></div>
      <span class="work__num">${pad(i + 1)}</span><h3 class="work__title">${esc(w.t)}</h3><p class="work__desc">${esc(w.d)}</p>
    </article>`).join('')
  new Swiper('.work__swiper', {
    loop: works.length > 3, grabCursor: true, slidesPerView: 1, spaceBetween: 24,
    pagination: { el: '.swiper-pagination', clickable: true },
    breakpoints: { 700: { slidesPerView: 2 }, 1150: { slidesPerView: 3 } }
  })

  const now = d.now || []
  $('#now-list').innerHTML = now.length ? now.map(n => {
    const p = Math.max(0, Math.min(100, +n.p || 0)), tags = String(n.g || '').split(',').map(x => x.trim()).filter(Boolean)
    return `<article class="now__card card-bg"><div class="now__top"><h3 class="now__title">${esc(n.t)}</h3><span class="chip${n.s === 'In progress' ? ' live' : ''}">${esc(n.s || 'In progress')}</span></div>
      <p>${esc(n.d)}</p><div><div class="bar"><i style="--w:${p}%"></i></div><span class="now__pct">${p}% done</span></div>
      ${tags.length ? `<div class="tags">${tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}</article>`
  }).join('') : '<p class="now__empty">Nothing to show right now. Check back soon.</p>'
  if (d.updated) $('#now-updated').textContent = 'Last updated ' + new Date(d.updated).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })

  revealAll()
}

async function loadData() {
  try { const r = await fetch('data.json?v=' + Date.now(), { cache: 'no-store' }); if (r.ok) return { ...DEFAULTS, ...(await r.json()) } } catch (e) { }
  return DEFAULTS
}

/*=============== CONTACT EMAIL (Web3Forms) ===============*/
const cf = $('#contact-form')
cf?.addEventListener('submit', async e => {
  e.preventDefault()
  const msg = $('#contact-msg'), btn = $('#contact-btn')
  if (/YOUR_/.test(cf.access_key.value)) { msg.textContent = '❌ Add your Web3Forms access key in index.html first.'; return }
  msg.textContent = 'Sending message...'; btn.disabled = true
  try {
    const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: new FormData(cf) }), data = await res.json()
    if (data.success) { msg.textContent = '✅ Message sent successfully'; cf.reset() }
    else msg.textContent = '❌ ' + (data.message || 'Something went wrong. Please try again.')
  } catch (err) { msg.textContent = '❌ Network error. Please check your connection.' }
  finally { btn.disabled = false; setTimeout(() => msg.textContent = '', 6000) }
})

/*=============== CHANGE HEADER STYLES / SCROLL UP / ACTIVE LINK ===============*/
const sections = $$('section[id]')
function onScroll() {
  const y = scrollY
  $('#header').classList.toggle('bg-header', y >= 50)
  $('#scroll-up').classList.toggle('show-scroll', y >= 350)
  sections.forEach(s => {
    const top = s.offsetTop - 110, link = $(`.nav__link[href="#${s.id}"]`)
    if (link) link.classList.toggle('active-link', y > top && y <= top + s.offsetHeight)
  })
}
addEventListener('scroll', onScroll, { passive: true }); onScroll()

/*=============== CUSTOM CURSOR ===============*/
if (matchMedia('(hover: hover)').matches) {
  const c = document.createElement('div'); c.className = 'cursor'; document.body.appendChild(c)
  let tx = 0, ty = 0, x = 0, y = 0
  addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY })
  ;(function loop() { x += (tx - x) * .18; y += (ty - y) * .18; c.style.left = x + 'px'; c.style.top = y + 'px'; requestAnimationFrame(loop) })()
  document.addEventListener('mouseover', e => c.classList.toggle('big', !!e.target.closest('a, button')))
}

/*=============== SCROLLREVEAL ANIMATION ===============*/
function revealAll() {
  if (!window.ScrollReveal || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const sr = ScrollReveal({ origin: 'top', distance: '60px', duration: 1800, delay: 200 })
  sr.reveal('.home__data, .home__images, .about__container, .section__title, .section__text')
  sr.reveal('.work__swiper, .now__card, .cert__card, .services__item, .skills__card, .contact__form, .contact__card, .footer__container', { interval: 100 })
}

/*=============== START ===============*/
loadData().then(d => { applyContent(d); renderStatic(); renderData(d) })