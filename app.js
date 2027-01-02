import { ExercisePlayer } from './player/player.js'
import { DAYS, EASIER, GOALS, GROUPS, LEVELS, MISTAKES, MOVES, MUSCLES, NEW_NOTE, NEW_SPLIT, PLANS, SPLITS, WEEKDAYS } from './content.js'
import * as EN from './en.js'
import { isoDate, makeHistory, sessions } from './history.js'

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
const db = { plan: 'ppl', sex: 'male', lang: 'ar', weeks: {}, logs: {} }
const own = (table, key) => typeof key === 'string' && Object.hasOwn(table, key)
/** ينظف الجدول والأوزان، سواء من الجهاز أو من نسخة احتياطية. */
function cleanWeeks(weeks) {
  const good = {}
  for (const plan in PLANS) {
    const week = weeks?.[plan]
    good[plan] = !Array.isArray(week) || week.length !== 7 || week.some((d) => !own(DAYS, d?.type) || !Array.isArray(d.items)) ? fresh(plan)
      : week.map((d) => ({ type: d.type, items: d.items.filter((x) => own(MOVES, x?.id)).map((x) => ({
        id: x.id, sets: Math.max(1, Math.min(10, Math.round(x.sets) || MOVES[x.id][2])), reps: String(x.reps || MOVES[x.id][3]).slice(0, 9) })) }))
  }
  return good
}
const DATE = /^\d{4}-\d\d-\d\d$/
function cleanLogs(logs) {
  const good = {}
  for (const [date, moves] of Object.entries(logs ?? {})) {
    if (!DATE.test(date)) continue
    for (const [id, sets] of Object.entries(moves ?? {})) {
      if (!own(MOVES, id) || !Array.isArray(sets)) continue
      ;(good[date] ??= {})[id] = sets.slice(0, 10).map((s) => ({ kg: String(s?.kg ?? '').slice(0, 6), reps: String(s?.reps ?? '').slice(0, 6), done: s?.done === true, ...DATE.test(s?.at) && { at: s.at } }))
    }
  }
  return good
}
let stored = {}
let blocked = false
try {
  stored = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}
} catch (error) { blocked = !(error instanceof SyntaxError) }
if (own(PLANS, stored.plan)) db.plan = stored.plan
if (stored.sex === 'female') db.sex = 'female'
if (stored.lang === 'en') db.lang = 'en'
db.weeks = cleanWeeks(stored.weeks)
db.logs = cleanLogs(stored.logs)
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(db)); blocked = false } catch { blocked = true }
  $('blocked').hidden = !blocked
}

/* ---------- اللغة ---------- */
// النص العربي هو المفتاح، والإنجليزي في en.js
const t = (text, ...values) => (db.lang === 'en' ? EN.TEXT[text] ?? text : text).replace(/\{(\d)\}/g, (_, i) => values[i])
const moveName = (id) => db.lang === 'en' ? EN.MOVES[id][0] : MOVES[id][0]
const moveHow = (id) => db.lang === 'en' ? EN.MOVES[id][1] : MOVES[id][4]
const dayName = (type) => t(DAYS[type][0])
const weekday = (i) => t(WEEKDAYS[i])
const comma = () => db.lang === 'en' ? ', ' : '، '
const isTimed = (reps) => /[ثs]/.test(reps)
const repsText = (reps) => isTimed(reps) ? reps.replace('ث', db.lang === 'en' ? 's' : 'ث') : t('{0} عدات', reps)
// نصوص الصفحة الثابتة: نحفظ العربي ونترجم منه
const fixed = []
const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
while (walk.nextNode()) {
  const node = walk.currentNode, text = node.data.trim()
  if (/[\u0600-\u06ff]/.test(text)) fixed.push(() => { node.data = node.data.replace(node.data.trim(), () => t(text)) })
}
for (const attr of ['aria-label', 'placeholder']) for (const e of document.querySelectorAll(`[${attr}]`)) {
  const text = e.getAttribute(attr)
  fixed.push(() => e.setAttribute(attr, t(text)))
}
function setLanguage() {
  document.documentElement.lang = db.lang
  document.documentElement.dir = db.lang === 'en' ? 'ltr' : 'rtl'
  document.title = t('جدول تمريني')
  for (const change of fixed) change()
  $('lang').textContent = db.lang === 'en' ? 'عربي' : 'EN'
  $('lang').lang = db.lang === 'en' ? 'ar' : 'en'
  $('lang').ariaLabel = db.lang === 'en' ? 'عربي' : 'English'
}
$('lang').onclick = () => {
  db.lang = db.lang === 'en' ? 'ar' : 'en'
  save()
  setLanguage()
  if (player) $('play').textContent = t(player.playing ? 'وقّف' : 'شغّل')
  describe()
  draw()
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
  const now = new Date()
  now.setDate(now.getDate() - now.getDay() + d)
  return isoDate(now)
}
const log = (d, id) => db.logs[stamp(d)]?.[id] ?? []
/** آخر مرة انعمل فيها التمرين، غير المرة المعروضة: [التاريخ، المجاميع] */
function previous(id) {
  const { [stamp(day)]: _, ...others } = db.logs
  for (const [date, moves] of sessions(others)) if (moves.has(id)) return [date, moves.get(id)]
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
const setsText = (n) => db.lang === 'en' ? `${n} ${n === 1 ? 'set' : 'sets'}` : count(n, 'مجموعة وحدة', 'مجموعتين', 'مجاميع', 'مجموعة')
const movesText = (n) => db.lang === 'en' ? `${n} ${n === 1 ? 'exercise' : 'exercises'}` : count(n, 'تمرين واحد', 'تمرينين', 'تمارين', 'تمرين')

/* ---------- المشغّل ---------- */
let player = null
try {
  player = new ExercisePlayer($('canvas'), { data: 'data', accent: 0xff4a2e, onMuscle: (m) => pickMuscle(m === muscle ? 0 : m) })
  player.library.onProgress = (got, size) => { $('bar').value = size ? got / size : 1 }
} catch (error) {
  console.error(error)
  $('loadtext').textContent = t('متصفحك ما يدعم المجسمات. الشرح والجدول شغالين عادي.')
  $('bar').hidden = true
}
/** الاسم والشرح والعضلات والأخطاء بلغة المستخدم. */
function describe() {
  $('name').textContent = moveName(current)
  $('how').textContent = moveHow(current)
  $('en').textContent = EN.MOVES[current][0]
  const e = meta[current]
  if (!e) return
  const en = db.lang === 'en'
  $('muscles').replaceChildren(...e.muscles.map((m, i) => button(en ? m.name : MUSCLES[m.name] ?? m.name, () => pickMuscle(muscle === i + 1 ? 0 : i + 1))))
  $('mistakes').replaceChildren(...e.mistakes.map((m) => button(en ? m.label : MISTAKES[m.label] ?? m.label, () => mistake?.id === m.id ? compare(null, false) : compare(m, true))))
  press()
}
let turn = 0
async function show(id) {
  const mine = ++turn
  current = id
  mistake = null
  wrong = false
  muscle = 0
  describe()
  try {
    if (!meta[id]) {
      if (!player) meta = Object.fromEntries((await (await fetch('data/index.json')).json()).exercises.map((e) => [e.id, e]))
      else meta = Object.fromEntries((await player.library.index).exercises.map((e) => [e.id, e]))
    }
    if (mine !== turn) return
    const e = meta[id]
    describe()
    if (!player) return
    $('loadtext').textContent = t('جاري التحميل')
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
    $('loadtext').textContent = t('ما قدرنا نحمّل المجسم. تأكد من النت واضغط التمرين مرة ثانية.')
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
  $('play').textContent = t(player.playing ? 'وقّف' : 'شغّل')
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
  $('plan').replaceChildren(...Object.entries(PLANS).map(([k, [name]]) => el('option', { value: k, textContent: t(name), selected: k === db.plan })))
  $('plans').replaceChildren(...Object.entries(PLANS).map(([k, [name, note]], i) =>
    el('button', { type: 'button', 'aria-pressed': String(k === db.plan), onclick: () => { choosePlan(k); $('plans').children[i].focus() } },
      el('b', { textContent: t(name) }), el('span', { textContent: t(note) }))))
  const now = new Date()
  $('week').replaceChildren(...week().map((d, i) => {
    const [done, all] = progress(i)
    const line = el('i')
    line.style.setProperty('--w', `${all ? 100 * done / all : 0}%`)
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + i).getDate()
    return el('button', { type: 'button', className: `${i === now.getDay() ? 'now ' : ''}${d.items.length ? '' : 'off'}`, 'aria-pressed': String(i === day),
      ariaLabel: weekday(i) + comma() + dayName(d.type), onclick: () => { editing = false; picking = null; openDay(i); $('week').children[i].focus() } },
    db.lang === 'en' ? weekday(i).slice(0, 3) : WEEKDAYS[i].replace(/^ال/, ''), el('b', { textContent: date }), el('small', { textContent: dayName(d.type) }), line)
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
  $('dayname').textContent = `${weekday(day)}: ${dayName(d.type)}`
  $('daysum').textContent = d.items.length ? t('{0}، خلصت {1} من {2} مجموعة', movesText(d.items.length), done, all) : t('يوم راحة')
  $('daybar').style.setProperty('--w', `${all ? 100 * done / all : 0}%`)
  $('prev').disabled = openRow <= 0
  $('next').disabled = openRow < 0 || openRow >= d.items.length - 1
  $('listtitle').hidden = !d.items.length
  const now = d.items[openRow]
  $('sets').replaceChildren(...now ? [drawSets(now)] : [button(t('زيده لتمارين {0}', weekday(day)), () => {
    openRow = d.items.push(makeItem(current)) - 1
    save()
    draw()
  }, { className: 'main' })])
  $('edit').textContent = t(editing ? 'خلصت التعديل' : 'عدّل اليوم')
  $('tip').hidden = !d.items.length
  const rows = d.items.map(drawItem)
  if (!d.items.length && !editing) {
    rows.push(el('div', { className: 'empty' },
      el('p', { textContent: t('اليوم راحة. نام زين واشرب ماي، والمشي الخفيف زين لك.') }),
      button(t('أبي أتمرن اليوم'), () => { editing = true; draw() }, { className: 'main' })))
  }
  if (editing) rows.push(el('div', { className: 'tools' }, button(t('زيد تمرين'), () => pick(-1), { className: 'main' })))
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
    } }, pic(x.id), el('span', {}, el('b', { textContent: moveName(x.id) }), el('small', { textContent: setsText(x.sets) + comma() + repsText(x.reps) })),
    el('span', { className: `n${done >= x.sets ? ' ok' : ''}`, textContent: done >= x.sets ? t('خلص') : done ? `${done}/${x.sets}` : '' })))
  if (editing) return box.append(drawTools(x, i)), box
  return box
}
function drawTools(x, i) {
  const items = today().items
  const change = (fn) => () => { fn(); save(); draw() }
  const move = (to) => change(() => { items.splice(i, 1); items.splice(to, 0, x); openRow = -1 })
  return el('div', { className: 'tools' },
    button('↑', move(i - 1), { className: 'sq', disabled: !i, ariaLabel: t('قدّم {0}', moveName(x.id)) }),
    button('↓', move(i + 1), { className: 'sq', disabled: i === items.length - 1, ariaLabel: t('أخّر {0}', moveName(x.id)) }),
    button('−', change(() => x.sets--), { className: 'sq', disabled: x.sets <= 1, ariaLabel: t('نقّص مجموعة') }),
    button('+', change(() => x.sets++), { className: 'sq', disabled: x.sets >= 10, ariaLabel: t('زيد مجموعة') }),
    el('label', {}, t('العدات '), el('input', { id: `reps-${i}`, value: isTimed(x.reps) ? repsText(x.reps) : x.reps, maxLength: 9, onchange: (e) => { x.reps = e.target.value.trim() || MOVES[x.id][3]; save(); draw() } })),
    button(t('بدّل'), () => pick(i)),
    button(t('شيل'), change(() => { items.splice(i, 1); openRow = -1 })))
}
function drawSets(x) {
  const [lastDate, before] = previous(x.id) ?? []
  const timed = isTimed(x.reps)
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
  box.append(el('p', { className: 'goal', textContent: t('الهدف: {0}', setsText(x.sets) + comma() + repsText(x.reps)) }))
  if (before) box.append(el('p', { className: 'last', textContent: t('آخر مرة ({0}): {1}', lastDate.slice(5).split('-').reverse().map(Number).join('/'), before.map((s) => s.kg ? t('{0} كيلو × {1}', s.kg, s.reps || '؟') : s.reps || '✓').join(comma())) }))
  for (let n = 0; n < x.sets; n++) {
    const s = sets[n] ?? {}
    const old = before?.[n] ?? before?.at(-1)
    const field = (key, name, hint) => el('label', {}, el('input', { id: `${key}-${x.id}-${n}`, type: 'text', inputMode: 'decimal', value: s[key] ?? '', placeholder: hint, ariaLabel: t('{0}، مجموعة {1}', name, n + 1), maxLength: 6, oninput: (e) => write(n, { [key]: e.target.value }) }), name)
    const kg = field('kg', t('كيلو'), old?.kg || '–')
    const reps = field('reps', t(timed ? 'ثانية' : 'عدة'), old?.reps || x.reps.replace(/[^\d-]/g, ''))
    box.append(el('div', { className: 'set' }, el('b', { textContent: n + 1 }), kg, reps,
      button(t(s.done ? 'تم' : 'خلصت'), () => {
        const done = !s.done
        // تاريخ اليوم الفعلي، حتى لو كان التمرين من يوم ثاني في الجدول
        write(n, { done, at: done ? isoDate(new Date()) : undefined, kg: kg.firstChild.value || (done && old?.kg) || '', reps: reps.firstChild.value || (done && old?.reps) || '' })
        if (done) navigator.storage?.persist?.().catch(() => {})
        const [finished, all] = progress(day)
        if (done && finished < all) startRest(/^[3-6](-|$)/.test(x.reps) ? REST.big : REST.small)
        else stopRest()
        draw()
        $(`kg-${x.id}-${Math.min(n + 1, x.sets - 1)}`)?.closest('.set').querySelector('button').focus({ preventScroll: true })
      }, { ariaLabel: t('{0}، مجموعة {1}', t(s.done ? 'تم' : 'خلصت'), n + 1), 'aria-pressed': String(Boolean(s.done)) })))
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
  $('arrtitle').textContent = t('رتّب: {0}', t(PLANS[db.plan][0]))
  $('rows').replaceChildren(...week().map((d, i) => el('div', { className: 'row' },
    el('b', { textContent: weekday(i) }),
    el('select', { id: `type-${i}`, ariaLabel: t('تمرين {0}', weekday(i)), onchange: (e) => { week()[i] = makeDay(e.target.value); changed() } },
      ...Object.entries(DAYS).map(([k, [name]]) => el('option', { value: k, textContent: t(name), selected: k === d.type }))),
    el('div', { className: 'tools' },
      button('↑', () => swap(i, i - 1), { className: 'sq', disabled: !i, ariaLabel: t('قدّم {0}', weekday(i)) }),
      button('↓', () => swap(i, i + 1), { className: 'sq', disabled: i === 6, ariaLabel: t('أخّر {0}', weekday(i)) }),
      button(t('عدّل'), () => { openDay(i); editing = true; draw(); location.hash = 'today' }, { ariaLabel: t('عدّل تمارين {0}', weekday(i)) })),
    el('p', { textContent: d.items.map((x) => moveName(x.id)).join(comma()) || t('ما في تمارين') }))))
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
    button(t(name), () => { onpick(k); const at = list.findIndex(([x]) => x === k); drawAdvise(); $(id).children[at].focus() }, { 'aria-pressed': String(chosen(k)) })))
  chips('level', Object.entries(LEVELS), (k) => ask.level === k, (k) => { ask.level = k })
  chips('goal', Object.entries(GOALS).map(([k, v]) => [k, v[0]]), (k) => ask.goal === k, (k) => { ask.goal = k })
  chips('pick', WEEKDAYS.map((w, i) => [i, w]), (k) => ask.days.has(k), (k) => { ask.days.has(k) ? ask.days.delete(k) : ask.days.add(k) })
  const best = advise()
  $('best').textContent = t(best?.[0] ?? 'اختار يوم واحد على الأقل')
  $('advice').textContent = best ? t(best[2]) + (ask.level === 'new' && ask.days.size > 4 ? ` ${t(NEW_NOTE)}` : '') : ''
  $('extra').textContent = best ? t(ask.level === 'new' && ask.goal === 'strong' ? 'أول شهرين اضبط الحركة بـ 8 إلى 10 عدات، والقوة بتزيد بروحها. بعدها ثقّل.' : GOALS[ask.goal][1]) : ''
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
  $('libtitle').textContent = !picking ? t('كل التمارين') : picking.row < 0 ? t('اختار تمرين تزيده يوم {0}', weekday(day)) : t('اختار بديل {0}', moveName(today().items[picking.row].id))
  $('groups').replaceChildren(...[['', 'الكل'], ...Object.entries(GROUPS)].map(([k, name]) => button(t(name), () => { group = k; drawLibrary() }, { 'aria-pressed': String(group === k) })))
  const words = plain($('search').value).split(/\s+/).filter(Boolean)
  const used = new Set(picking ? today().items.map((x) => x.id) : [])
  const found = IDS.filter((id) => !used.has(id) && (!group || MOVES[id][1] === group) && words.every((w) => plain(`${MOVES[id][0]} ${EN.MOVES[id][0]} ${GROUPS[MOVES[id][1]]} ${EN.TEXT[GROUPS[MOVES[id][1]]]} ${id.replaceAll('-', ' ')}`).includes(w)))
  $('grid').replaceChildren(...found.map((id) => el('button', { type: 'button', onclick: () => choose(id) }, pic(id), el('b', { textContent: moveName(id) }), el('small', { textContent: t(GROUPS[MOVES[id][1]]) }))))
  if (!found.length) $('grid').append(el('p', { textContent: t('ما لقينا تمرين بهالاسم.') }))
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

/* ---------- السجل ---------- */
const past = makeHistory({
  db, save, t, el, button, pic, moveName,
  lang: () => db.lang,
  groupName: (id) => t(GROUPS[MOVES[id][1]]),
  isTimed: (id) => isTimed(MOVES[id][3]),
  redraw: () => draw(),
  /** النسخة تزيد على الموجود، وما تمسح تمرين مسجل. */
  replace(data) {
    const logs = cleanLogs(data.logs)
    for (const [date, moves] of Object.entries(logs)) for (const [id, sets] of Object.entries(moves)) {
      const mine = ((db.logs[date] ??= {})[id] ??= [])
      sets.forEach((s, n) => { if (!mine[n]?.done) mine[n] = s })
    }
    if (own(PLANS, data.plan)) db.plan = data.plan
    if (data.weeks) db.weeks = cleanWeeks(data.weeks)
    save()
    openDay(day)
    return sessions(logs).size
  },
})

/* ---------- التنقل ---------- */
function draw() {
  drawTop()
  const view = ['arrange', 'library', 'advise', 'history'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today'
  for (const v of ['today', 'arrange', 'library', 'advise', 'history']) $(`view-${v}`).hidden = v !== view
  for (const a of document.querySelectorAll('nav a')) a.hash === `#${view}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')
  if (view === 'today') drawDay()
  if (view === 'arrange') drawArrange()
  if (view === 'library') drawLibrary()
  if (view === 'advise') drawAdvise()
  if (view === 'history') past.draw()
}
let shown = location.hash
addEventListener('hashchange', () => {
  if (location.hash !== '#library') picking = null
  if (shown !== location.hash) scrollTo(0, 0)
  if (shown !== location.hash) past.open()
  shown = location.hash
  draw()
})
setLanguage()
$('blocked').hidden = !blocked
openDay(day)
