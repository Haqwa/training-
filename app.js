import { ExercisePlayer } from './player/player.js'
import { DAYS, EASIER, GOALS, GROUPS, LEVELS, MISTAKES, MOVES, MUSCLES, NEW_NOTE, NEW_SPLIT, PLANS, SPLITS, WEEKDAYS } from './content.js'

const $ = (id) => document.getElementById(id)
const IDS = Object.keys(MOVES)
const KEY = 'tamreeni-v1'
const REST = { big: 120, small: 75 }

/* ---------- الحفظ ---------- */
const fresh = (plan) => PLANS[plan][2].split(' ').map(makeDay)
function makeDay(type) {
  return { type, items: DAYS[type][1].split(' ').filter(Boolean).map(makeItem) }
}
function makeItem(id) {
  return { id, sets: MOVES[id][2], reps: MOVES[id][3] }
}
const db = { plan: 'ppl', sex: 'male', weeks: {}, logs: {} }
try {
  Object.assign(db, JSON.parse(localStorage.getItem(KEY) ?? '{}'))
} catch { /* نبدأ من الصفر */ }
if (!PLANS[db.plan]) db.plan = 'ppl'
for (const plan in PLANS) {
  const week = db.weeks[plan]
  if (!Array.isArray(week) || week.length !== 7 || week.some((d) => !DAYS[d?.type] || !Array.isArray(d.items))) db.weeks[plan] = fresh(plan)
  else for (const d of week) d.items = d.items.filter((x) => MOVES[x.id])
}
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* التخزين مقفول */ }
}

/* ---------- الحالة ---------- */
let day = new Date().getDay()
let current = null // معرّف التمرين المعروض
let openRow = -1
let editing = false
let picking = null // { row } للتبديل، { row: -1 } للإضافة
let group = ''
let meta = {}
let mistake = null
let wrong = false
let muscle = 0

const week = () => db.weeks[db.plan]
const today = () => week()[day]
/** تاريخ هاليوم في الأسبوع الحالي، بتوقيت الجهاز. */
function stamp(d) {
  const t = new Date()
  t.setDate(t.getDate() - t.getDay() + d)
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
}
const log = (d, id) => db.logs[stamp(d)]?.[id] ?? []
function previous(id) {
  const now = stamp(day)
  for (const date of Object.keys(db.logs).sort().reverse()) {
    const sets = date < now && db.logs[date][id]?.filter((s) => s?.done)
    if (sets?.length) return sets
  }
  return null
}
function progress(d) {
  let done = 0, all = 0
  for (const x of week()[d].items) {
    all += x.sets
    done += log(d, x.id).slice(0, x.sets).filter((s) => s?.done).length
  }
  return [done, all]
}

/* ---------- أدوات العرض ---------- */
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on') || k in e && k !== 'list') e[k] = v
    else e.setAttribute(k, v)
  }
  e.append(...kids.filter((k) => k != null))
  return e
}
const button = (text, onclick, props = {}) => el('button', { type: 'button', textContent: text, onclick, ...props })
function pic(id) {
  const i = IDS.indexOf(id)
  const e = el('span', { className: 'pic' })
  e.style.setProperty('--p', `${(i % 10) * 100 / 9}% ${Math.floor(i / 10) * 100 / 7}%`)
  return e
}
const count = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`
const setsText = (n) => count(n, 'مجموعة وحدة', 'مجموعتين', 'مجاميع', 'مجموعة')
const movesText = (n) => count(n, 'تمرين واحد', 'تمرينين', 'تمارين', 'تمرين')

/* ---------- المشغّل ---------- */
let player = null
try {
  player = new ExercisePlayer($('canvas'), { data: 'data', accent: 0xff4a2e, onMuscle: (m) => pickMuscle(m === muscle ? 0 : m) })
  player.library.onProgress = (got, size) => { $('bar').value = size ? got / size : 1 }
} catch (error) {
  console.error(error)
  $('loadtext').textContent = 'متصفحك ما يدعم المجسمات. الشرح والجدول شغالين عادي.'
  $('bar').hidden = true
}
let turn = 0
async function show(id) {
  const mine = ++turn
  current = id
  mistake = null
  wrong = false
  muscle = 0
  const move = MOVES[id]
  $('name').textContent = move[0]
  $('how').textContent = move[4]
  try {
    if (!meta[id]) {
      if (!player) meta = Object.fromEntries((await (await fetch('data/index.json')).json()).exercises.map((e) => [e.id, e]))
      else meta = Object.fromEntries((await player.library.index).exercises.map((e) => [e.id, e]))
    }
    if (mine !== turn) return
    const e = meta[id]
    $('en').textContent = e.name
    $('muscles').replaceChildren(...e.muscles.map((m, i) => button(MUSCLES[m.name] ?? m.name, () => pickMuscle(muscle === i + 1 ? 0 : i + 1))))
    $('mistakes').replaceChildren(...e.mistakes.map((m) => button(MISTAKES[m.label] ?? m.label, () => mistake?.id === m.id ? compare(null, false) : compare(m, true))))
    press()
    if (!player) return
    $('loadtext').textContent = 'جاري التحميل'
    $('bar').hidden = false
    $('load').hidden = false
    await player.load(id, db.sex, e.muscles.map((m) => m.share))
    if (mine !== turn) return
    $('load').hidden = true
    // إذا ضغط على خطأ أو عضلة قبل ما يخلص التحميل
    if (mistake) player.compare(mistake, wrong)
    if (muscle) player.select(muscle)
  } catch (error) {
    if (mine !== turn) return
    console.error(error)
    $('loadtext').textContent = 'ما قدرنا نحمّل المجسم. تأكد من النت واضغط التمرين مرة ثانية.'
    $('bar').hidden = true
    $('load').hidden = false
  }
}
function pickMuscle(i) {
  muscle = i
  player?.select(i)
  press()
}
function compare(m, bad) {
  mistake = m
  wrong = bad
  player?.compare(m, bad)
  press()
}
function press() {
  const set = (b, on) => b.setAttribute('aria-pressed', String(on))
  ;[...$('muscles').children].forEach((b, i) => set(b, muscle === i + 1))
  ;[...$('mistakes').children].forEach((b, i) => set(b, mistake?.id === meta[current].mistakes[i].id))
  $('form').hidden = !mistake
  for (const b of $('form').children) set(b, (b.dataset.form === 'wrong') === wrong)
  for (const b of $('sex').children) set(b, b.dataset.sex === db.sex)
}
for (const b of $('form').children) b.onclick = () => compare(mistake, b.dataset.form === 'wrong')
for (const b of $('sex').children) b.onclick = () => { db.sex = b.dataset.sex; save(); press(); if (current) show(current) }
$('play').onclick = () => {
  if (!player) return
  player.playing ? player.pause() : player.play()
  $('play').textContent = player.playing ? 'وقّف' : 'شغّل'
}
$('slow').onclick = () => {
  if (!player) return
  player.speed = player.speed === 1 ? 0.4 : 1
  $('slow').setAttribute('aria-pressed', String(player.speed !== 1))
}
const step = (by) => {
  const next = today().items[openRow + by]
  if (!next) return
  openRow += by
  show(next.id)
  draw()
}
$('prev').onclick = () => step(-1)
$('next').onclick = () => step(1)

/* ---------- الجدول والأسبوع ---------- */
function choosePlan(k) {
  db.plan = k
  save()
  editing = false
  picking = null
  openDay(day)
}
function drawTop() {
  $('plan').replaceChildren(...Object.entries(PLANS).map(([k, [name]]) => el('option', { value: k, textContent: name, selected: k === db.plan })))
  $('plans').replaceChildren(...Object.entries(PLANS).map(([k, [name, note]], i) =>
    el('button', { type: 'button', 'aria-pressed': String(k === db.plan), onclick: () => { choosePlan(k); $('plans').children[i].focus() } },
      el('b', { textContent: name }), el('span', { textContent: note }))))
  const now = new Date()
  $('week').replaceChildren(...week().map((d, i) => {
    const [done, all] = progress(i)
    const line = el('i')
    line.style.setProperty('--w', `${all ? 100 * done / all : 0}%`)
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + i).getDate()
    return el('button', { type: 'button', className: `${i === now.getDay() ? 'now ' : ''}${d.items.length ? '' : 'off'}`, 'aria-pressed': String(i === day),
      ariaLabel: `${WEEKDAYS[i]}، ${DAYS[d.type][0]}`, onclick: () => { editing = false; picking = null; openDay(i); $('week').children[i].focus() } },
    WEEKDAYS[i].replace(/^ال/, ''), el('b', { textContent: date }), el('small', { textContent: DAYS[d.type][0] }), line)
  }))
}
$('plan').onchange = () => choosePlan($('plan').value)
function openDay(i) {
  day = i
  const items = today().items
  openRow = items.length ? 0 : -1
  if (items.length && items[0].id !== current) show(items[0].id)
  else if (!current) show(IDS[0])
  draw()
}

/* ---------- تمرين اليوم ---------- */
function drawDay() {
  const d = today()
  const [done, all] = progress(day)
  $('dayname').textContent = `${WEEKDAYS[day]}: ${DAYS[d.type][0]}`
  $('daysum').textContent = d.items.length ? `${movesText(d.items.length)}، خلصت ${done} من ${all} مجموعة` : 'يوم راحة'
  $('daybar').style.setProperty('--w', `${all ? 100 * done / all : 0}%`)
  $('prev').disabled = openRow <= 0
  $('next').disabled = openRow < 0 || openRow >= d.items.length - 1
  $('listtitle').hidden = !d.items.length
  const now = d.items[openRow]
  $('sets').replaceChildren(...now ? [drawSets(now)] : [button(`زيده لتمارين ${WEEKDAYS[day]}`, () => {
    openRow = d.items.push(makeItem(current)) - 1
    save()
    draw()
  }, { className: 'main' })])
  $('edit').textContent = editing ? 'خلصت التعديل' : 'عدّل اليوم'
  $('tip').hidden = !d.items.length
  const rows = d.items.map(drawItem)
  if (!d.items.length && !editing) {
    rows.push(el('div', { className: 'empty' },
      el('p', { textContent: 'اليوم راحة. نام زين واشرب ماي، والمشي الخفيف زين لك.' }),
      button('أبي أتمرن اليوم', () => { editing = true; draw() }, { className: 'main' })))
  }
  if (editing) rows.push(el('div', { className: 'tools' }, button('زيد تمرين', () => pick(-1), { className: 'main' })))
  $('list').replaceChildren(...rows)
}
$('edit').onclick = () => { editing = !editing; draw() }

function drawItem(x, i) {
  const done = log(day, x.id).slice(0, x.sets).filter((s) => s?.done).length
  const box = el('div', { className: `ex${i === openRow ? ' on' : ''}` },
    el('button', { type: 'button', className: 'open', 'aria-current': String(i === openRow), onclick: () => {
      openRow = i
      draw()
      show(x.id)
      if (innerWidth <= 820) $('stage').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    } }, pic(x.id), el('span', {}, el('b', { textContent: MOVES[x.id][0] }), el('small', { textContent: `${setsText(x.sets)}، ${x.reps} ${x.reps.includes('ث') ? '' : 'عدات'}` })),
    el('span', { className: `n${done >= x.sets ? ' ok' : ''}`, textContent: done >= x.sets ? 'خلص' : done ? `${done}/${x.sets}` : '' })))
  if (editing) return box.append(drawTools(x, i)), box
  return box
}
function drawTools(x, i) {
  const items = today().items
  const change = (fn) => () => { fn(); save(); draw() }
  const move = (to) => change(() => { items.splice(i, 1); items.splice(to, 0, x); openRow = -1 })
  return el('div', { className: 'tools' },
    button('↑', move(i - 1), { className: 'sq', disabled: !i, ariaLabel: `قدّم ${MOVES[x.id][0]}` }),
    button('↓', move(i + 1), { className: 'sq', disabled: i === items.length - 1, ariaLabel: `أخّر ${MOVES[x.id][0]}` }),
    button('−', change(() => x.sets--), { className: 'sq', disabled: x.sets <= 1, ariaLabel: 'نقّص مجموعة' }),
    button('+', change(() => x.sets++), { className: 'sq', disabled: x.sets >= 10, ariaLabel: 'زيد مجموعة' }),
    el('label', {}, 'العدات ', el('input', { id: `reps-${i}`, value: x.reps, maxLength: 9, onchange: (e) => { x.reps = e.target.value.trim() || MOVES[x.id][3]; save(); draw() } })),
    button('بدّل', () => pick(i)),
    button('شيل', change(() => { items.splice(i, 1); openRow = -1 })))
}
function drawSets(x) {
  const before = previous(x.id)
  const timed = x.reps.includes('ث')
  const sets = log(day, x.id)
  const write = (n, change) => {
    const slot = (db.logs[stamp(day)] ??= {})
    const all = (slot[x.id] ??= [])
    // المصفوفة بدون فراغات عشان تنحفظ صح
    while (all.length <= n) all.push({ kg: '', reps: '', done: false })
    Object.assign(all[n], change)
    save()
  }
  const box = el('div', { className: 'sets' })
  box.append(el('p', { className: 'goal', textContent: `الهدف: ${setsText(x.sets)}، ${x.reps} ${timed ? '' : 'عدات'}` }))
  if (before) box.append(el('p', { className: 'last', textContent: `آخر مرة: ${before.map((s) => `${s.kg ? `${s.kg} كيلو × ` : ''}${s.reps || '؟'}`).join('، ')}` }))
  for (let n = 0; n < x.sets; n++) {
    const s = sets[n] ?? {}
    const old = before?.[n] ?? before?.at(-1)
    const field = (key, name, hint) => el('label', {}, el('input', { id: `${key}-${x.id}-${n}`, type: 'text', inputMode: 'decimal', value: s[key] ?? '', placeholder: hint, ariaLabel: `${name}، مجموعة ${n + 1}`, maxLength: 6, oninput: (e) => write(n, { [key]: e.target.value }) }), name)
    const kg = field('kg', 'كيلو', old?.kg || '–')
    const reps = field('reps', timed ? 'ثانية' : 'عدة', old?.reps || x.reps.replace(/[^\d-]/g, ''))
    box.append(el('div', { className: 'set' }, el('b', { textContent: n + 1 }), kg, reps,
      button(s.done ? 'تم' : 'خلصت', () => {
        const done = !s.done
        write(n, { done, kg: kg.firstChild.value || (done && old?.kg) || '', reps: reps.firstChild.value || (done && old?.reps) || '' })
        const [finished, all] = progress(day)
        if (done && finished < all) startRest(/^[3-6](-|$)/.test(x.reps) ? REST.big : REST.small)
        else stopRest()
        draw()
        $(`kg-${x.id}-${Math.min(n + 1, x.sets - 1)}`)?.closest('.set').querySelector('button').focus({ preventScroll: true })
      }, { ariaLabel: `${s.done ? 'تم' : 'خلصت'}، مجموعة ${n + 1}`, 'aria-pressed': String(Boolean(s.done)) })))
  }
  return box
}

/* ---------- الراحة ---------- */
let end = 0, timer = 0, sound = null
function startRest(seconds) {
  try { sound ??= new AudioContext(); sound.resume() } catch { /* بدون صوت */ }
  end = Date.now() + seconds * 1000
  clearInterval(timer)
  timer = setInterval(tick, 250)
  tick()
  $('rest').hidden = false
}
function stopRest() {
  clearInterval(timer)
  $('rest').hidden = true
}
function tick() {
  const left = Math.ceil((end - Date.now()) / 1000)
  $('clock').textContent = `${Math.floor(Math.max(0, left) / 60)}:${String(Math.max(0, left) % 60).padStart(2, '0')}`
  if (left > 0) return
  stopRest()
  if (!sound) return
  const beep = sound.createOscillator(), gain = sound.createGain()
  gain.gain.value = 0.15
  beep.connect(gain).connect(sound.destination)
  beep.start()
  beep.stop(sound.currentTime + 0.35)
}
$('plus').onclick = () => { end += 30000; tick() }
$('skip').onclick = stopRest

/* ---------- ترتيب الجدول ---------- */
function drawArrange() {
  $('arrtitle').textContent = `رتّب: ${PLANS[db.plan][0]}`
  $('rows').replaceChildren(...week().map((d, i) => el('div', { className: 'row' },
    el('b', { textContent: WEEKDAYS[i] }),
    el('select', { id: `type-${i}`, ariaLabel: `تمرين ${WEEKDAYS[i]}`, onchange: (e) => { week()[i] = makeDay(e.target.value); changed() } },
      ...Object.entries(DAYS).map(([k, [name]]) => el('option', { value: k, textContent: name, selected: k === d.type }))),
    el('div', { className: 'tools' },
      button('↑', () => swap(i, i - 1), { className: 'sq', disabled: !i, ariaLabel: `قدّم ${WEEKDAYS[i]}` }),
      button('↓', () => swap(i, i + 1), { className: 'sq', disabled: i === 6, ariaLabel: `أخّر ${WEEKDAYS[i]}` }),
      button('عدّل', () => { openDay(i); editing = true; draw(); location.hash = 'today' }, { ariaLabel: `عدّل تمارين ${WEEKDAYS[i]}` })),
    el('p', { textContent: d.items.map((x) => MOVES[x.id][0]).join('، ') || 'ما في تمارين' }))))
}
function changed() {
  save()
  openDay(day)
}
function swap(a, b) {
  const w = week()
  ;[w[a], w[b]] = [w[b], w[a]]
  changed()
}
$('reset').onclick = () => { db.weeks[db.plan] = fresh(db.plan); changed() }

/* ---------- النصيحة ---------- */
const ask = { level: 'new', goal: 'size', days: new Set([0, 2, 4]) }
function advise() {
  const n = ask.days.size
  return ask.level === 'new' && n === 3 ? NEW_SPLIT : SPLITS[n]
}
/** يعدّل التمرين على خبرة الشخص وهدفه. */
function tailor(d) {
  const kept = new Set(d.items.map((x) => x.id))
  d.items = d.items.map((x, i) => {
    const heavy = /^(5|5-10|6-8|8-10)$/.test(x.reps)
    if (ask.level === 'new') {
      const easy = EASIER[x.id]
      if (easy && !kept.has(easy)) { kept.add(easy); x = makeItem(easy) }
      x.sets = Math.max(2, Math.min(3, x.sets - (i > 2 ? 1 : 0)))
      if (/^(5|5-10|6-8)$/.test(x.reps)) x.reps = '8-10'
      return x
    }
    if (ask.level === 'pro' && i < 2) x.sets++
    if (ask.goal === 'strong' && heavy) x.reps = x.reps === '8-10' ? '6-8' : x.reps === '6-8' ? '4-6' : x.reps
    if (ask.goal === 'lean' && x.reps === '8-10') x.reps = '10-12'
    return x
  })
  return d
}
function drawAdvise() {
  const chips = (id, list, chosen, onpick) => $(id).replaceChildren(...list.map(([k, name]) =>
    button(name, () => { onpick(k); const at = list.findIndex(([x]) => x === k); drawAdvise(); $(id).children[at].focus() }, { 'aria-pressed': String(chosen(k)) })))
  chips('level', Object.entries(LEVELS), (k) => ask.level === k, (k) => { ask.level = k })
  chips('goal', Object.entries(GOALS).map(([k, v]) => [k, v[0]]), (k) => ask.goal === k, (k) => { ask.goal = k })
  chips('pick', WEEKDAYS.map((w, i) => [i, w]), (k) => ask.days.has(k), (k) => { ask.days.has(k) ? ask.days.delete(k) : ask.days.add(k) })
  const best = advise()
  $('best').textContent = best?.[0] ?? 'اختار يوم واحد على الأقل'
  $('advice').textContent = best ? best[2] + (ask.level === 'new' && ask.days.size > 4 ? ` ${NEW_NOTE}` : '') : ''
  $('extra').textContent = best ? (ask.level === 'new' && ask.goal === 'strong' ? 'أول شهرين اضبط الحركة بـ ٨ إلى ١٠ عدات، والقوة بتزيد بروحها. بعدها ثقّل.' : GOALS[ask.goal][1]) : ''
  $('make').disabled = !best
}
$('make').onclick = () => {
  const types = advise()[1].split(' ')
  db.plan = 'mine'
  db.weeks.mine = WEEKDAYS.map((_, i) => ask.days.has(i) ? tailor(makeDay(types.shift())) : makeDay('rest'))
  save()
  editing = false
  // نفتح أقرب يوم تمرين من اليوم
  const now = new Date().getDay()
  openDay([0, 1, 2, 3, 4, 5, 6].map((k) => (now + k) % 7).find((k) => ask.days.has(k)))
  location.hash = 'today'
}

/* ---------- كل التمارين ---------- */
function pick(row) {
  picking = { row }
  group = row < 0 ? '' : MOVES[today().items[row].id][1]
  $('search').value = ''
  location.hash = 'library'
  draw()
}
const plain = (s) => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
function drawLibrary() {
  $('libtitle').textContent = !picking ? 'كل التمارين' : picking.row < 0 ? `اختار تمرين تزيده يوم ${WEEKDAYS[day]}` : `اختار بديل ${MOVES[today().items[picking.row].id][0]}`
  $('groups').replaceChildren(...[['', 'الكل'], ...Object.entries(GROUPS)].map(([k, name]) => button(name, () => { group = k; drawLibrary() }, { 'aria-pressed': String(group === k) })))
  const words = plain($('search').value).split(/\s+/).filter(Boolean)
  const used = new Set(picking ? today().items.map((x) => x.id) : [])
  const found = IDS.filter((id) => !used.has(id) && (!group || MOVES[id][1] === group) && words.every((w) => plain(`${MOVES[id][0]} ${GROUPS[MOVES[id][1]]} ${id}`).includes(w)))
  $('grid').replaceChildren(...found.map((id) => el('button', { type: 'button', onclick: () => choose(id) }, pic(id), el('b', { textContent: MOVES[id][0] }), el('small', { textContent: GROUPS[MOVES[id][1]] }))))
  if (!found.length) $('grid').append(el('p', { textContent: 'ما لقينا تمرين بهالاسم.' }))
}
$('search').oninput = drawLibrary
function choose(id) {
  if (picking) {
    const items = today().items
    if (picking.row < 0) items.push(makeItem(id))
    else items[picking.row] = makeItem(id)
    openRow = items.findIndex((x) => x.id === id)
    picking = null
    save()
  } else {
    openRow = today().items.findIndex((x) => x.id === id)
  }
  show(id)
  location.hash = 'today'
  draw()
  scrollTo(0, 0)
}

/* ---------- التنقل ---------- */
function draw() {
  drawTop()
  const view = ['arrange', 'library', 'advise'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today'
  for (const v of ['today', 'arrange', 'library', 'advise']) $(`view-${v}`).hidden = v !== view
  for (const a of document.querySelectorAll('nav a')) a.hash === `#${view}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')
  if (view === 'today') drawDay()
  if (view === 'arrange') drawArrange()
  if (view === 'library') drawLibrary()
  if (view === 'advise') drawAdvise()
}
let shown = location.hash
addEventListener('hashchange', () => {
  if (location.hash !== '#library') picking = null
  if (shown !== location.hash) scrollTo(0, 0)
  shown = location.hash
  draw()
})
openDay(day)
