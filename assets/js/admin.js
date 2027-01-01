const $ = s => document.querySelector(s)
const E = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const b64 = s => btoa(unescape(encodeURIComponent(s))), unb64 = s => decodeURIComponent(escape(atob(s.replace(/\s/g, ''))))
const img = ['i', 'Image', 'image']
// [title, is a list?, fields]
const S = {
  profile: ['Profile & about', 0, [['intro', 'Greeting line'], ['headline', 'Headline'], ['roles', 'Typed roles (comma separated)'], ['desc', 'Intro text', 'area'], ['photo', 'Your photo', 'image'], ['aboutTitle', 'About heading (empty keeps current)', 'area'], ['aboutText', 'About text (empty keeps current)', 'area']]],
  works: ['Works', 1, [['t', 'Title'], ['d', 'Description', 'area'], img, ['l', 'Project link']]],
  now: ['Currently working on', 1, [['t', 'Project'], ['d', 'What you are doing', 'area'], ['s', 'Status', ['Planning', 'In progress', 'Testing', 'Launched', 'On hold']], ['p', 'Progress (0-100)', 'number'], ['g', 'Tags (comma separated)']]],
  certificates: ['Certificates', 1, [['t', 'Certificate name'], ['issuer', 'Issued by'], ['date', 'Date'], img, ['l', 'Verification link']]],
  services: ['Services', 1, [['t', 'Service'], ['d', 'Description', 'area'], ['tags', 'Tags (comma separated)'], ['icon', 'Remix Icon class']]],
  skills: ['Skills', 1, [['t', 'Group'], ['items', 'Skills (comma separated)'], ['icon', 'Remix Icon class']]],
  testimonials: ['Testimonials', 1, [['n', 'Client name'], ['q', 'What they said', 'area']]],
  contact: ['Contact & socials', 0, ['email', 'phone', 'location', 'facebook', 'instagram', 'linkedin', 'github'].map(k => [k, k[0].toUpperCase() + k.slice(1)])]
}
let cfg = {}, data = {}, view = 'dashboard', ed = null
try { cfg = JSON.parse(localStorage.getItem('dv_admin')) || {} } catch (e) { }

const toast = t => { $('#toast').textContent = t; $('#toast').classList.add('on'); setTimeout(() => $('#toast').classList.remove('on'), 3500) }
const dirty = () => $('#pub').hidden = false
async function gh(path, body) {
  const r = await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}${body ? '' : '?t=' + Date.now()}`, { method: body ? 'PUT' : 'GET', headers: { Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json' }, body: body && JSON.stringify(body) })
  if (!r.ok) throw Error({ 401: 'The token is wrong or expired.', 403: 'The token needs Contents: Read and write.', 404: 'Repository or data.json not found. Check the names and token access.' }[r.status] || 'GitHub error ' + r.status + '. Try again.')
  return r.json()
}

function field([k, label, type], v) {
  v = E(v)
  if (Array.isArray(type)) return `<label>${label}<select name="${k}">${type.map(o => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`
  if (type === 'area') return `<label>${label}<textarea name="${k}" rows="3">${v}</textarea></label>`
  if (type === 'image') return `<label>${label} path or link<input name="${k}" value="${v}"></label><label>Or upload a new one<input type="file" accept="image/*" data-for="${k}"></label>`
  return `<label>${label}<input name="${k}" value="${v}" ${type === 'number' ? 'type="number" min="0" max="100"' : ''}></label>`
}

function render() {
  $('#menu').innerHTML = [['dashboard', ['Dashboard']], ...Object.entries(S)].map(([k, s]) => `<button data-v="${k}" class="${k === view ? 'on' : ''}">${s[0]}</button>`).join('')
  const s = S[view]
  $('#title').textContent = s ? s[0] : 'Dashboard'
  if (!s) return $('#view').innerHTML = `<section class="card hello"><h2>Welcome, Davis</h2></section><div class="stats">${Object.entries(S).filter(x => x[1][1]).map(([k, x]) => `<button class="card stat" data-v="${k}"><b>${(data[k] || []).length}</b><span class="mute">${x[0]}</span></button>`).join('')}</div>`
  const [title, isList, fields] = s
  const list = isList ? data[view] ||= [] : null
  const item = isList ? list[ed] || {} : data[view] ||= {}
  $('#view').innerHTML = `<form class="card fm" id="f"><h3>${isList ? (ed === null ? 'Add new' : 'Edit') : title}</h3>${fields.map(f => field(f, item[f[0]])).join('')}<div class="acts"><button class="btn">${isList && ed === null ? 'Add' : 'Save changes'}</button>${ed !== null ? '<button type="button" class="btn g" data-a="cancel">Cancel</button>' : ''}</div></form>` +
    (isList ? `<section class="card">${list.map((x, i) => `<div class="row">${x.i ? `<div class="thumb" style="background-image:url('${E(encodeURI(x.i))}')"></div>` : ''}<div class="g1"><b>${E(x.t || x.n)}</b></div><div class="acts">${[['up', '↑'], ['down', '↓'], ['edit', 'Edit'], ['del', 'Delete']].map(([a, l]) => `<button class="btn s ${a === 'del' ? 'd' : 'g'}" data-a="${a}" data-i="${i}">${l}</button>`).join('')}</div></div>`).join('') || '<div class="empty">Nothing here yet. Add your first one above.</div>'}</section>` : '')
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-v],[data-a]')
  if (!b) return
  const { v, a } = b.dataset, i = +b.dataset.i, l = data[view]
  if (v) { view = v; ed = null; $('#side').classList.remove('open') }
  if (a === 'edit') { ed = i; scrollTo(0, 0) }
  if (a === 'cancel') ed = null
  if (a === 'del' && confirm('Delete this item?')) { l.splice(i, 1); ed = null; dirty() }
  const j = i + (a === 'up' ? -1 : 1)
  if ((a === 'up' || a === 'down') && l[j]) { [l[i], l[j]] = [l[j], l[i]]; ed = null; dirty() }
  render()
})
document.addEventListener('submit', e => {
  if (e.target.id !== 'f') return
  e.preventDefault()
  const o = Object.fromEntries(new FormData(e.target))
  if (!S[view][1]) data[view] = o
  else if (ed === null) data[view].unshift(o)
  else data[view][ed] = o
  ed = null; dirty(); render(); toast('Saved. Press Publish to put it online.')
})
document.addEventListener('change', async e => {
  const el = e.target, file = el.files?.[0]
  if (!file) return
  const form = el.form, path = `assets/img/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`
  const btn = form.querySelector('.btn'); btn.disabled = true; toast('Uploading...')
  try {
    const content = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(file) })
    await gh(path, { message: 'Upload image', content })
    form.elements[el.dataset.for].value = path; toast('Uploaded. Now save.')
  } catch (err) { toast(err.message) }
  btn.disabled = false
})

async function load() {
  try {
    data = JSON.parse(unb64((await gh('data.json')).content))
    $('#login').hidden = true; $('#app').hidden = false
    try { localStorage.setItem('dv_admin', JSON.stringify(cfg)) } catch (e) { }
    render()
  } catch (err) { $('#le').textContent = err.message }
}
$('#lf').onsubmit = e => { e.preventDefault(); cfg = Object.fromEntries(new FormData(e.target)); load() }
$('#burger').onclick = () => $('#side').classList.toggle('open')
$('#out').onclick = () => { localStorage.removeItem('dv_admin'); location.reload() }
$('#pubbtn').onclick = async () => {
  $('#pubbtn').disabled = true
  try {
    const { sha } = await gh('data.json')
    data.updated = new Date().toISOString()
    await gh('data.json', { message: 'Admin update', content: b64(JSON.stringify(data, null, 2)), sha })
    $('#pub').hidden = true; toast('Published. The site updates in about a minute.')
  } catch (err) { toast(err.message) }
  $('#pubbtn').disabled = false
}
onbeforeunload = e => { if (!$('#pub').hidden) e.preventDefault() }
if (cfg.token) load()
