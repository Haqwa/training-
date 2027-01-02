import { ExercisePlayer } from '../player/player.js'
import { MISTAKES as OLD_MISTAKES, MUSCLES } from '../content.js'
import { isoDate, num } from '../history.js'
import { GROUPS, MISTAKES, MOVES, SPLITS, TOOLS, TYPES } from './data.js'
import * as P from './plan.js'
import * as S from './store.js'

const { db, save } = S
const $ = (id) => document.getElementById(id)
const IDS = Object.keys(MOVES)
const HAQWA = 'Haqwa gym exercises'

/* ---------- اللغة ---------- */
/** النص باللغتين جنب بعض. */
const T = (ar, en) => db.lang === 'en' ? en : ar
const pick = (pair) => pair[db.lang === 'en' ? 1 : 0]
const WEEK = [['الأحد', 'Sunday'], ['الاثنين', 'Monday'], ['الثلاثاء', 'Tuesday'], ['الأربعاء', 'Wednesday'], ['الخميس', 'Thursday'], ['الجمعة', 'Friday'], ['السبت', 'Saturday']]
const shortDay = (i) => T(WEEK[i][0].replace(/^ال/, ''), WEEK[i][1].slice(0, 3))
const nameOf = (id) => pick(MOVES[id].name)
const groupOf = (id) => pick(GROUPS[MOVES[id].group])
const few = (n, one, two, some, many) => n === 1 ? one : n === 2 ? two : `${n} ${n > 2 && n < 11 ? some : many}`
const setsText = (n) => T(few(n, 'مجموعة وحدة', 'مجموعتين', 'مجاميع', 'مجموعة'), `${n} ${n === 1 ? 'set' : 'sets'}`)
const movesText = (n) => T(few(n, 'تمرين واحد', 'تمرينين', 'تمارين', 'تمرين'), `${n} ${n === 1 ? 'exercise' : 'exercises'}`)
const minText = (n) => T(`${n} دقيقة`, `${n} min`)
const comma = () => T('، ', ', ')
const unit = (id) => MOVES[id].timed ? T('ثانية', 'sec') : T('عدات', 'reps')
const range = (x) => x.lo === x.hi ? `${x.lo}` : `${x.lo}–${x.hi}`
const kgText = (n) => `${n.toLocaleString('en', { maximumFractionDigits: 1 })} ${T('كيلو', 'kg')}`
const setText = (id, s) => s.kg ? `${kgText(s.kg)} × ${s.reps}` : `${s.reps} ${unit(id)}`
const title = (d) => !d.type ? T('تمرين', 'Workout') : pick(TYPES[d.type]) + (d.n > 1 ? ` ${d.n}` : '')
const asDate = (iso) => new Date(`${iso}T12:00`)
const dateText = (iso, options = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat(T('ar-QA-u-nu-latn-ca-gregory', 'en-GB'), options).format(asDate(iso))

/* ---------- أدوات العرض ---------- */
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) k.startsWith('on') || (k in e && k !== 'list') ? e[k] = v : e.setAttribute(k, v)
  e.append(...kids.flat().filter((k) => k != null && k !== false))
  return e
}
const button = (text, onclick, props = {}) => el('button', { type: 'button', textContent: text, onclick, ...props })
const ICONS = {
  home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z', plan: 'M4 6h16v14H4zM4 11h16M8 3v4M16 3v4', moves: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12', chart: 'M5 20V12M12 20V5M19 20v-5', play: 'M8 5v14l11-7z', pause: 'M8 5v14M16 5v14',
  set: 'M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4', x: 'M6 6l12 12M18 6 6 18', back: 'M15 5l-7 7 7 7', swap: 'M4 9h15l-4-4M20 15H5l4 4', list: 'M4 7h16M4 12h16M4 17h16', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6',
}
function icon(name) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  e.setAttribute('viewBox', '0 0 24 24')
  e.setAttribute('class', `i${name === 'back' ? ' flip' : ''}`)
  e.setAttribute('aria-hidden', 'true')
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  p.setAttribute('d', ICONS[name])
  e.append(p)
  return e
}
const iconButton = (name, label, onclick, props = {}) => el('button', { type: 'button', className: 'sq', ariaLabel: label, onclick, ...props }, icon(name))
function pic(id) {
  const i = IDS.indexOf(id), e = el('span', { className: 'pic' })
  e.style.setProperty('--p', `${(i % 12) * 100 / 11}% ${Math.floor(i / 12) * 100 / 11}%`)
  return e
}
const card = (...kids) => el('section', { className: 'card' }, ...kids)
const pair = (options, chosen, onpick, label) => el('div', { className: 'pair', role: 'group', ariaLabel: label }, options.map(([k, name]) => button(name, () => onpick(k), { 'aria-pressed': String(k === chosen) })))
const chips = (options, chosen, onpick, line) => el('div', { className: `chips${line ? ' line' : ''}` }, options.map(([k, name]) => button(name, () => onpick(k), { 'aria-pressed': String(k === chosen) })))
const meter = (part) => { const i = el('i'); i.style.setProperty('--w', `${Math.min(100, 100 * part)}%`); return el('div', { className: 'meter' }, i) }
const item = (id, note, onclick, ...more) => el('button', { type: 'button', className: 'item', onclick }, pic(id), el('span', {}, el('b', { textContent: nameOf(id) }), el('small', { textContent: note })), ...more)

let toastTimer = 0
function toast(text) {
  $('toast').textContent = text
  $('toast').className = 'on'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { $('toast').className = '' }, 3200)
}
function sheet(name, ...kids) {
  const fresh = el('div', {}, el('div', { className: 'row' }, el('h2', { textContent: name }), iconButton('x', T('سكّر', 'Close'), closeSheet)), ...kids)
  $('sheet').replaceChildren(fresh)
  $('sheet').ariaLabel = name
  if (!$('sheet').open) $('sheet').showModal()
  $('sheet').scrollTop = 0
}
const closeSheet = () => $('sheet').close()
$('sheet').onclick = (e) => { if (e.target === $('sheet')) closeSheet() }
/** سؤال تأكيد قبل أي مسح. */
const confirmSheet = (name, text, yes, action) => sheet(name, el('p', { textContent: text }), button(yes, () => { closeSheet(); action() }, { className: 'main' }), button(T('لا، رجوع', 'No, go back'), closeSheet))

/* ---------- المجسم ---------- */
let player = null
let meta = null
let shownMove = ''
let mistake = null, wrong = false
function makePlayer() {
  if (player !== null) return
  try {
    player = new ExercisePlayer($('canvas'), { data: ['../data', 'data'], accent: S.ACCENTS[db.accent] })
    player.library.onProgress = (got, size) => { $('bar').value = size ? got / size : 1 }
  } catch (error) { console.error(error); player = false }
}
let turn = 0
let drawPlay = () => {}
async function loadMove(id) {
  makePlayer()
  const mine = ++turn
  shownMove = `${id}|${db.sex}`
  mistake = null
  $('load').hidden = false
  $('bar').hidden = !player
  $('loadtext').textContent = player ? T('جاري تحميل الحركة', 'Loading the movement') : T('متصفحك ما يدعم المجسمات. الباقي شغال عادي.', 'Your browser cannot show 3D. Everything else works.')
  try {
    if (!meta) {
      const parts = player ? [await player.library.index] : await Promise.all(['../data', 'data'].map(async (d) => (await fetch(`${d}/index.json`)).json()))
      meta = Object.fromEntries(parts.flatMap((p) => p.exercises).map((e) => [e.id, e]))
      if (mine === turn) drawMistakes()
    }
    if (mine !== turn || !player) return
    await player.load(id, db.sex, meta[id].muscles.map((m) => m.share))
    if (mine !== turn) return
    $('load').hidden = true
    drawPlay()
    if (mistake) player.compare(mistake, wrong)
  } catch (error) {
    if (mine !== turn) return
    console.error(error)
    shownMove = ''
    $('bar').hidden = true
    $('loadtext').textContent = T('ما قدرنا نحمّل الحركة. تأكد من النت وافتح التمرين مرة ثانية.', 'Could not load the movement. Check your connection and open it again.')
  }
}
/** الأزرار فوق المجسم. `goal` و `dots` للتمرين الشغال بس. */
function drawStage(id, { back, side = [], goal, dots }) {
  $('stage').hidden = false
  const playing = el('button', { type: 'button', className: 'sq', onclick: () => { if (!player) return; player.playing ? player.pause() : player.play(); drawPlay() } })
  drawPlay = () => { const on = player && player.playing; playing.replaceChildren(icon(on ? 'pause' : 'play')); playing.ariaLabel = on ? T('وقّف', 'Pause') : T('شغّل', 'Play') }
  drawPlay()
  const slow = button(player && player.speed !== 1 ? '½' : '1×', () => { if (!player) return; player.speed = player.speed === 1 ? 0.5 : 1; slow.textContent = player.speed === 1 ? '1×' : '½' }, { className: 'sq', dir: 'ltr', ariaLabel: T('السرعة', 'Speed') })
  $('over').replaceChildren(
    el('div', { className: 'side' }, iconButton('back', T('رجوع', 'Back'), back), playing, slow, ...side),
    pair([['male', T('رجل', 'Male')], ['female', T('امرأة', 'Female')]], db.sex, (k) => { db.sex = k; save(); draw() }, T('المجسم', 'Body')),
    goal ? el('div', { className: 'goal' }, el('b', { textContent: goal }), unit(id)) : '',
    el('div', { className: 'title' }, el('h2', { textContent: nameOf(id) }), dots ?? ''))
  if (shownMove !== `${id}|${db.sex}`) loadMove(id)
}
function drawMistakes() {
  const box = $('mistakes')
  const id = box?.dataset.id
  if (!id || !meta) return
  const e = meta[id]
  const choose = (m, bad) => { mistake = m; wrong = bad; if (player) player.compare(m, bad); drawMistakes() }
  const muscles = e.muscles.map((m) => T(MUSCLES[m.name] ?? m.name, m.name)).join(comma())
  const nodes = [el('p', { className: 'soft', textContent: T('يشتغل: ', 'Works: ') + muscles })]
  if (e.mistakes.length) nodes.push(el('h3', { textContent: T('الأخطاء الشائعة', 'Common mistakes') }),
    el('div', { className: 'chips' }, e.mistakes.map((m) => button(T(MISTAKES[m.label] ?? OLD_MISTAKES[m.label] ?? m.label, m.label), () => mistake?.id === m.id ? choose(null, false) : choose(m, true), { 'aria-pressed': String(mistake?.id === m.id) }))))
  if (mistake) nodes.push(pair([[true, T('الغلط', 'Wrong')], [false, T('الصح', 'Right')]], wrong, (k) => choose(mistake, k), T('الحركة', 'Form')))
  box.replaceChildren(...nodes)
}
const howCard = (id) => card(el('h3', { textContent: T('كيف تسويه', 'How to do it') }), el('p', { textContent: pick(MOVES[id].how) }), el('div', { id: 'mistakes', className: 'card', 'data-id': id, style: 'padding:0' }))

/* ---------- البداية والأسئلة ---------- */
function drawWelcome() {
  return [
    el('p', { className: 'brand', dir: 'ltr', textContent: HAQWA }),
    el('div', { className: 'hero' }, pic('dumbbell-lateral-raise')),
    el('h1', { textContent: T('جدولك على مقاسك', 'A plan made for you') }),
    el('p', { textContent: T('جاوب على كم سؤال ونرتب لك أسبوعك. وكل تمرين تشوف حركته 3D.', 'Answer a few questions and get your week. Every exercise moves in 3D.') }),
    button(T('يلا نبدأ', 'Let’s start'), () => startAsk(), { className: 'dark' }),
    db.plan.length ? button(T('ارجع للرئيسية', 'Back to home'), () => go('home'), { className: 'plain' })
      : button(T('English', 'عربي'), () => { db.lang = T('en', 'ar'); save(); draw() }, { className: 'plain', lang: T('en', 'ar') }),
    el('p', { dir: 'ltr', style: 'text-align:center;font-weight:700', textContent: 'Live up to it' }),
  ]
}
let ask = null // { a: الأجوبة، at: رقم السؤال، plan }
function startAsk() {
  ask = { a: { ...structuredClone(db.plan.length ? db.answers : S.answers()) }, at: 0, name: db.name }
  go('ask')
}
const QUESTIONS = {
  name: () => ({ q: T('شنو نسميك؟', 'What should we call you?'), sub: T('اختياري، ويبقى على تلفونك.', 'Optional. It stays on your phone.') }),
  place: () => ({ q: T('وين بتتمرن؟', 'Where will you train?'), key: 'place', options: [['gym', T('النادي', 'Gym'), T('أجهزة وبار ودمبل وكيبل', 'Machines, bars, dumbbells, cables')], ['home', T('البيت', 'Home'), T('نختار على الأدوات اللي عندك', 'We pick for the gear you have')]] }),
  tools: () => ({ q: T('شنو عندك في البيت؟', 'What do you have at home?'), sub: T('اختار كل اللي عندك. ما عندك شي؟ كمّل، ونعطيك تمارين بوزن جسمك.', 'Pick all you have. Nothing? Continue and train with your body weight.'), key: 'tools', many: true, options: Object.entries(TOOLS).map(([k, v]) => [k, pick(v)]) }),
  goal: () => ({ q: T('شنو هدفك؟', 'What is your goal?'), key: 'goal', options: [['size', T('أكبّر عضلي', 'Build muscle'), T('عدات متوسطة وراحة كافية', 'Medium reps, enough rest')], ['strong', T('أصير أقوى', 'Get stronger'), T('أوزان أثقل وراحة أطول', 'Heavier weights, longer rest')], ['lean', T('لياقة ونزول وزن', 'Fitness and weight loss'), T('عدات أكثر وراحة أقصر. ونزول الوزن يعتمد على أكلك بعد.', 'More reps, shorter rest. Weight loss also depends on food.')]] }),
  level: () => ({ q: T('كم لك تتمرن؟', 'How long have you trained?'), key: 'level', options: [['new', T('توني بادي', 'Just starting'), T('أقل من 6 شهور. تمارين أسهل ومجاميع أقل.', 'Under 6 months. Easier exercises, fewer sets.')], ['mid', T('من 6 شهور لسنتين', '6 months to 2 years')], ['pro', T('أكثر من سنتين', 'Over 2 years')]] }),
  days: () => ({ q: T('أي أيام تتمرن؟', 'Which days will you train?'), sub: T('من يومين لين 6 أيام.', 'From 2 to 6 days.'), key: 'days', many: true, max: 6, min: 2, options: WEEK.map((w, i) => [i, pick(w)]) }),
  time: () => ({ q: T('كم وقتك للتمرين؟', 'How long is a workout?'), key: 'time', options: [[30, T('نص ساعة', '30 minutes'), T('4 تمارين تقريباً', 'About 4 exercises')], [45, T('45 دقيقة', '45 minutes'), T('6 تمارين تقريباً', 'About 6 exercises')], [60, T('ساعة أو أكثر', 'An hour or more'), T('لين 8 تمارين', 'Up to 8 exercises')]] }),
  split: (a) => ({ q: T('أي نوع جدول تبي؟', 'Which kind of plan?'), sub: T('حطينا علامة على الأنسب لأيامك.', 'The best fit for your days is marked.'), key: 'split', options: P.splitsFor(a).map((k) => [k, pick(SPLITS[k].name), pick(SPLITS[k].note), k === P.bestSplit(a)]) }),
  focus: () => ({ q: T('تبي تركز على عضلة؟', 'Focus on a muscle?'), sub: T('نزيد لها مجموعة في كل تمرين.', 'We add a set to each of its exercises.'), key: 'focus', options: [['', T('لا، متوازن', 'No, balanced')], ['chest', T('الصدر', 'Chest')], ['back', T('الظهر', 'Back')], ['shoulders', T('الأكتاف', 'Shoulders')], ['arms', T('الباي والتراي', 'Arms')], ['legs', T('الريول', 'Legs')], ['hams', T('المؤخرة والخلفي', 'Glutes and hamstrings')], ['core', T('البطن', 'Abs')]] }),
  ready: () => ({ q: T('جدولك جاهز', 'Your plan is ready'), sub: T('تقدر تبدّل أي تمرين بعدين من صفحة الجدول.', 'You can swap any exercise later from Plan.') }),
}
const order = () => Object.keys(QUESTIONS).filter((k) => k !== 'tools' || ask.a.place === 'home')
function drawAsk() {
  const keys = order(), k = keys[ask.at], question = QUESTIONS[k](ask.a), a = ask.a
  const step = (by) => {
    ask.at += by
    if (ask.at < 0) { ask = null; return go('welcome') }
    const next = order()[ask.at]
    if (next === 'split' && by > 0 && (ask.byDays !== a.days.length || !P.splitsFor(a).includes(a.split))) { a.split = P.bestSplit(a); ask.byDays = a.days.length }
    if (next === 'ready') ask.plan = P.makePlan(a)
    draw()
    scrollTo(0, 0)
    $('view').querySelector('h1').focus()
  }
  const nodes = [
    el('div', { className: 'row', style: 'gap:14px' }, el('div', { className: 'steps', role: 'img', ariaLabel: `${ask.at + 1} / ${keys.length}` }, keys.map((_, i) => el('i', { className: i <= ask.at ? 'on' : '' }))), iconButton('back', T('السؤال اللي قبل', 'Previous question'), () => step(-1))),
    el('h1', { textContent: question.q, tabIndex: -1, style: 'outline:0' }), question.sub ? el('p', { className: 'soft', textContent: question.sub }) : '',
  ]
  if (k === 'name') nodes.push(el('input', { id: 'myname', value: ask.name, maxLength: 20, autocomplete: 'given-name', ariaLabel: T('الاسم', 'Name'), placeholder: T('اسمك', 'Your name'), oninput: (e) => { ask.name = e.target.value } }))
  if (question.options) nodes.push(...question.options.map(([value, name, note, best], i) => {
    const on = question.many ? a[k].includes(value) : a[k] === value
    return el('button', { type: 'button', className: 'choice', 'aria-pressed': String(on), onclick: () => {
      if (!question.many) a[k] = value
      else if (on) a[k] = a[k].filter((x) => x !== value)
      else if (a[k].length < (question.max ?? 99)) a[k] = [...a[k], value]
      else return toast(T('خل لك يوم راحة على الأقل', 'Keep at least one rest day'))
      draw()
      $('view').querySelectorAll('.choice')[i].focus()
    } }, el('span', {}, el('b', {}, name, best ? el('em', { textContent: T('الأنسب لك', 'Best for you') }) : ''), note ? el('small', { textContent: note }) : ''))
  }))
  if (k === 'ready') nodes.push(...ask.plan.map((d) => card(
    el('div', { className: 'row' }, el('h2', { textContent: title(d) }), el('small', { textContent: `${pick(WEEK[d.day])}${comma()}${T('حوالي', 'about')} ${minText(P.minutes(d.items))}` })),
    el('div', { className: 'thumbs' }, d.items.map((x) => pic(x.id))), el('small', { textContent: d.items.map((x) => nameOf(x.id)).join(comma()) }))))
  const short = question.min && a[k].length < question.min
  nodes.push(el('div', { className: 'foot' }, button(k === 'ready' ? T('اعتمد الجدول', 'Use this plan') : T('التالي', 'Next'), () => {
    if (k !== 'ready') return step(1)
    db.name = ask.name.trim()
    db.answers = a
    db.plan = ask.plan
    ask = null
    save()
    go('home')
  }, { className: 'main', disabled: Boolean(short) })))
  return nodes
}

/* ---------- الأسبوع والإحصائيات ---------- */
/** تواريخ الأسبوع الحالي من الأحد. */
function weekDates(back = 0) {
  const now = new Date()
  return [0, 1, 2, 3, 4, 5, 6].map((i) => isoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + i - 7 * back)))
}
const logsIn = (dates) => db.logs.filter((l) => l.date >= dates[0] && l.date <= dates[6])
const setsIn = (logs) => logs.reduce((s, l) => s + Object.values(l.items).reduce((n, x) => n + x.length, 0), 0)
/** كم أسبوع ورا بعض فيه تمرين. الأسبوع الحالي ما يكسر السلسلة إذا ما خلص. */
function streak() {
  let n = logsIn(weekDates()).length ? 1 : 0
  for (let back = 1; logsIn(weekDates(back)).length; back++) n++
  return n
}
/** تمرين اليوم، وإذا اليوم راحة أو خلص، اللي بعده. */
function nextDay() {
  const now = new Date().getDay(), did = db.logs.some((l) => l.date === S.today())
  for (let k = did ? 1 : 0; k <= 7; k++) {
    const d = db.plan.find((d) => d.day === (now + k) % 7 && d.items.length)
    if (d) return { d, k }
  }
  return null
}

/* ---------- الرئيسية ---------- */
function drawHome() {
  const dates = weekDates(), logs = logsIn(dates), now = new Date().getDay(), next = nextDay()
  const all = db.plan.reduce((s, d) => s + P.countSets(d.items), 0), lifted = logs.reduce((s, l) => s + P.volume(l), 0)
  const o = db.open
  const head = el('div', { className: 'row' }, el('div', {}, el('h1', { textContent: db.name ? T(`هلا \u2068${db.name}\u2069`, `Hi \u2068${db.name}\u2069`) : T('هلا والله', 'Hello') }), el('p', { className: 'soft', textContent: dateText(S.today()) })), iconButton('set', T('الإعدادات', 'Settings'), settings))
  const big = (note, d, text, onclick) => el('section', { className: 'today' }, el('div', {}, el('small', { textContent: note }), el('h2', { textContent: title(d) }), el('small', { textContent: `${movesText(d.items.length)}${comma()}${setsText(P.countSets(d.items))}` }), button(text, onclick, { className: 'dark' })), pic(d.items[0].id))
  const nodes = [S.blocked ? el('p', { className: 'tip bad', textContent: T('المتصفح مانع الحفظ، وأوزانك بتضيع إذا سكرت. افتح الموقع في نافذة عادية.', 'This browser blocks saving, so your weights will be lost. Use a normal window.') }) : '', head]
  if (o) nodes.push(big(T('تمرينك مفتوح', 'Workout in progress'), o, T('كمّل التمرين', 'Continue'), () => go('workout')))
  else if (next) {
    const when = next.k === 0 ? T('تمرين اليوم', 'Today') : next.k === 1 ? T('تمرين باجر', 'Tomorrow') : T(`تمرين ${pick(WEEK[next.d.day])}`, pick(WEEK[next.d.day]))
    nodes.push(big(when, next.d, next.k ? T('تبي تسويه الحين؟', 'Do it now') : T('ابدأ التمرين', 'Start workout'), () => begin(next.d)))
    nodes.push(button(T('تعبان اليوم؟ خذ النسخة الخفيفة', 'Tired today? Take the light version'), () => begin(next.d, true)))
  } else nodes.push(card(el('p', { textContent: T('جدولك فاضي. زيد تمارين من صفحة الجدول.', 'Your plan is empty. Add exercises in Plan.') })))
  nodes.push(card(el('div', { className: 'days' }, dates.map((date, i) => el('div', { className: `${db.plan.some((d) => d.day === i) ? 'plan ' : ''}${logs.some((l) => l.date === date) ? 'did ' : ''}${i === now ? 'now' : ''}` }, shortDay(i), el('b', { textContent: +date.slice(8) }))))))
  nodes.push(card(el('h3', { textContent: T('هالأسبوع', 'This week') }),
    el('div', { className: 'stats' }, [[`${logs.length}/${db.plan.length}`, T('تمارين', 'Workouts')], [`${setsIn(logs)}/${all}`, T('مجاميع', 'Sets')], [Math.round(lifted).toLocaleString('en'), T('كيلو رفعتها', 'kg lifted')]].map(([n, name]) => el('div', {}, el('b', { textContent: n }), el('span', { textContent: name })))),
    meter(db.plan.length ? logs.length / db.plan.length : 0),
    el('small', { textContent: streak() > 1 ? T(`${few(streak(), '', 'أسبوعين', 'أسابيع', 'أسبوع')} ورا بعض وأنت ملتزم`, `${streak()} weeks in a row`) : T('تمرينة وحدة في الأسبوع تحافظ على سلسلتك', 'One workout a week keeps your streak') })))
  if (S.carried) nodes.push(el('p', { className: 'tip', textContent: T(`نقلنا لك ${S.carried} من أيامك المسجلة في البرنامج الأول.`, `We brought ${S.carried} days from your first app.`) }))
  return nodes
}

/* ---------- الإعدادات ---------- */
function settings() {
  const row = (name, note, onclick) => el('button', { type: 'button', className: 'item', onclick }, el('span', { style: 'flex:1' }, el('b', { textContent: name }), el('small', { textContent: note })))
  sheet(T('الإعدادات', 'Settings'),
    el('div', { className: 'row' }, el('b', { textContent: T('اللغة', 'Language') }), pair([['ar', 'عربي'], ['en', 'English']], db.lang, (k) => { db.lang = k; save(); draw(); settings() }, 'Language')),
    el('div', { className: 'row' }, el('b', { textContent: T('اللون', 'Colour') }), ...Object.entries(S.ACCENTS).map(([k, c], i) => el('button', { type: 'button', className: 'swatch', style: `--c:${c}`, 'aria-pressed': String(db.accent === k), ariaLabel: `${T('لون', 'Colour')} ${i + 1}`, onclick: () => { db.accent = k; save(); draw(); settings() } }))),
    row(T('عيد الأسئلة', 'Redo the questions'), T('جدولك الحالي يبقى لين تعتمد اليديد', 'Your plan stays until you accept a new one'), () => { closeSheet(); startAsk() }),
    row(T('عدّل جدولي', 'Edit my plan'), T('بدّل أو زيد أو شيل تمارين', 'Swap, add or remove exercises'), () => { closeSheet(); go('plan') }),
    row(T('صفحة البداية', 'Welcome page'), T('ارجع لأول شاشة', 'Back to the first screen'), () => { closeSheet(); go('welcome') }),
    row(T('النسخة الاحتياطية', 'Backup'), T('احفظ أوزانك أو رجعها', 'Save or restore your weights'), backupSheet),
    el('small', {}, T('سجلك محفوظ على هالجهاز بس. المجسمات من ', 'Your log stays on this device. 3D models from '), el('a', { href: 'https://github.com/cihataykas/talktofit-3d-exercises', textContent: 'TalktoFit 3D Exercises', style: 'color:inherit' }), T('، والأجهزة من ', ', equipment from '), el('a', { href: '../data/gym3d-LICENSE.txt', textContent: 'gym3d', style: 'color:inherit' }), T('، برخصة MIT.', ', MIT license.')))
}
const canShare = (file) => navigator.canShare?.({ files: [file] })
async function give(file) {
  if (canShare(file)) { try { return await navigator.share({ files: [file] }) } catch (e) { if (e.name === 'AbortError') return } }
  const link = el('a', { href: URL.createObjectURL(file), download: file.name })
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}
function backupSheet() {
  const text = el('textarea', { id: 'paste', placeholder: T('أو الصق النسخة هني', 'Or paste the backup here'), ariaLabel: T('الصق النسخة', 'Paste the backup'), dir: 'ltr' })
  const load = (data) => {
    const n = S.restore(data)
    if (n === null) return toast(T('هذي مب نسخة صحيحة', 'This is not a valid backup'))
    closeSheet(); draw(); toast(T(`رجعت النسخة. انزاد ${n} تمرين.`, `Restored. ${n} workouts added.`))
  }
  const file = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { if (file.files[0]) load(await file.files[0].text()) } })
  sheet(T('النسخة الاحتياطية', 'Backup'),
    el('p', { className: 'soft', textContent: T('خذ نسخة كل فترة، أو قبل ما تبدل تلفونك.', 'Take a backup now and then, or before you change phones.') }),
    button(T('احفظ نسخة', 'Save a backup'), () => give(new File([S.backup()], `haqwa-gym-${S.today()}.json`, { type: 'application/json' })), { className: 'main' }),
    button(T('انسخها كنص', 'Copy as text'), async () => { try { await navigator.clipboard.writeText(S.backup()); toast(T('انتسخت', 'Copied')) } catch { text.value = S.backup(); text.select(); toast(T('انسخ النص من المربع', 'Copy the text from the box')) } }),
    el('h3', { textContent: T('رجّع نسخة', 'Restore') }), button(T('اختار الملف', 'Choose the file'), () => file.click()), file, text, button(T('رجّع من النص', 'Restore from text'), () => load(text.value)))
}

/* ---------- الجدول ---------- */
let editing = -1
function drawPlan() {
  const nodes = [el('div', { className: 'row' }, el('h1', { textContent: T('جدولي', 'My plan') }), el('small', { textContent: pick(SPLITS[db.answers.split].name) }))]
  db.plan.forEach((d, i) => {
    const on = editing === i
    const change = (fn) => () => { fn(); save(); draw() }
    const rows = d.items.flatMap((x, j) => {
      const open = item(x.id, `${setsText(x.sets)}${comma()}${range(x)} ${unit(x.id)}`, () => go(`move/${x.id}`))
      if (!on) return [open]
      return [open, el('div', { className: 'edit' },
        iconButton('up', T('قدّمه', 'Move up'), change(() => d.items.splice(j - 1, 0, ...d.items.splice(j, 1))), { disabled: !j }), iconButton('down', T('أخّره', 'Move down'), change(() => d.items.splice(j + 1, 0, ...d.items.splice(j, 1))), { disabled: j === d.items.length - 1 }),
        button('−', change(() => x.sets--), { className: 'sq', disabled: x.sets < 2, ariaLabel: T('نقّص مجموعة', 'One set less') }), button('+', change(() => x.sets++), { className: 'sq', disabled: x.sets > 9, ariaLabel: T('زيد مجموعة', 'One set more') }),
        button(T('بدّل', 'Swap'), () => swapSheet(x.id, new Set(d.items.map((y) => y.id)), (id) => { d.items[j] = { ...P.target(id, db.answers, x.rest > 75), sets: x.sets }; save(); draw() })),
        button(T('شيل', 'Remove'), change(() => d.items.splice(j, 1)), { className: 'bad' }))]
    })
    nodes.push(card(
      el('div', { className: 'row' }, el('div', {}, el('h2', { textContent: title(d) }), el('small', { textContent: `${pick(WEEK[d.day])}${comma()}${T('حوالي', 'about')} ${minText(P.minutes(d.items))}` })), button(on ? T('تم', 'Done') : T('عدّل', 'Edit'), () => { editing = on ? -1 : i; draw() }, { ariaLabel: `${on ? T('تم', 'Done') : T('عدّل', 'Edit')} ${title(d)}` })),
      on ? el('select', { id: `day-${i}`, ariaLabel: T('اليوم', 'Day'), onchange: (e) => {
        const to = +e.target.value, other = db.plan.find((y) => y !== d && y.day === to)
        if (other) other.day = d.day
        d.day = to
        db.plan.sort((p, q) => p.day - q.day)
        editing = db.plan.indexOf(d)
        save(); draw()
      } }, WEEK.map((w, k) => el('option', { value: k, textContent: pick(w), selected: k === d.day }))) : '',
      ...rows,
      on ? button(T('زيد تمرين', 'Add an exercise'), () => { adding = d; filter = { group: '', tool: '', mine: true, text: '' }; go('moves') })
        : button(T('ابدأ هالتمرين', 'Start this workout'), () => begin(d), { disabled: !d.items.length })))
  })
  nodes.push(button(T('سوّ لي جدول يديد', 'Make a new plan'), startAsk))
  return nodes
}
function swapSheet(id, used, done) {
  const found = P.swaps(id, P.gear(db.answers), used)
  sheet(T(`بديل ${nameOf(id)}`, `Instead of ${nameOf(id)}`), ...found.length ? found.map((m) => item(m, MOVES[m].need.includes('bw') ? `${groupOf(m)}${comma()}${T('بوزن الجسم', 'body weight')}` : groupOf(m), () => { closeSheet(); done(m) })) : [el('p', { textContent: T('ما في بديل يناسب أدواتك.', 'No other exercise fits your gear.') })])
}

/* ---------- كل التمارين ---------- */
let adding = null
let filter = { group: '', tool: '', mine: false, text: '' }
const KINDS = () => [['', T('كل الأدوات', 'All gear')], ['bw', T('وزن الجسم', 'Body weight')], ['db', pick(TOOLS.db)], ['bar', T('بار', 'Barbell')], ['cable', T('كيبل', 'Cable')], ['machine', T('أجهزة', 'Machines')], ...['kb', 'band', 'trx', 'pullbar'].map((k) => [k, pick(TOOLS[k])])]
const plain = (s) => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
function drawMoves() {
  const have = P.gear(db.answers), used = new Set(adding?.items.map((x) => x.id))
  const grid = el('div', { className: 'grid' }), total = el('small')
  const fill = () => {
    const words = plain(filter.text).split(/\s+/).filter(Boolean)
    const found = IDS.filter((id) => !used.has(id) && (!filter.group || MOVES[id].group === filter.group) && (!filter.tool || MOVES[id].need.includes(filter.tool)) && (!filter.mine || P.fits(id, have)) && words.every((w) => plain([...MOVES[id].name, ...GROUPS[MOVES[id].group], id].join(' ')).includes(w)))
    total.textContent = found.length ? movesText(found.length) : T('ما لقينا تمرين. شيل واحد من الفلاتر.', 'Nothing found. Remove a filter.')
    grid.replaceChildren(...found.map((id) => el('button', { type: 'button', onclick: () => {
      if (!adding) return go(`move/${id}`)
      adding.items.push(P.target(id, db.answers, false)); adding = null; save(); go('plan')
    } }, pic(id), el('b', { textContent: nameOf(id) }), el('small', { textContent: groupOf(id) }))))
  }
  const put = (k) => (v) => { filter[k] = v; const left = [...document.querySelectorAll('.chips.line')].map((c) => c.scrollLeft); draw(); document.querySelectorAll('.chips.line').forEach((c, i) => { c.scrollLeft = left[i] }) }
  fill()
  return [el('h1', { textContent: adding ? T(`زيد على ${title(adding)}`, `Add to ${title(adding)}`) : T('التمارين', 'Exercises') }),
    el('input', { id: 'search', type: 'search', value: filter.text, placeholder: T('دوّر بالعربي أو الإنجليزي', 'Search in Arabic or English'), ariaLabel: T('بحث', 'Search'), oninput: (e) => { filter.text = e.target.value; fill() } }),
    chips([['', T('الكل', 'All')], ...Object.entries(GROUPS).map(([k, v]) => [k, pick(v)])], filter.group, put('group'), true), chips(KINDS(), filter.tool, put('tool'), true),
    chips([[true, T('يناسب أدواتي', 'Fits my gear')], [false, T('كل التمارين', 'All exercises')]], filter.mine, put('mine')), total, grid]
}
function drawMove(id) {
  drawStage(id, { back: () => history.length > 1 ? history.back() : go('moves') })
  const b = P.best(db.logs, id)
  const nodes = [howCard(id)]
  if (b.count) nodes.push(card(el('h3', { textContent: T('رقمك', 'Your best') }), el('p', { textContent: b.kg ? `${T('أعلى وزن', 'Heaviest')}: ${kgText(b.kg)}` : `${T('أكثر شي', 'Most')}: ${b.reps} ${unit(id)}` }), b.one && !P.assisted(id) ? el('small', { textContent: T(`تقدير أعلى وزن تقدر ترفعه مرة وحدة: ${kgText(Math.round(b.one))}`, `Estimated one-rep max: ${kgText(Math.round(b.one))}`) }) : '', button(T('شوف تقدمك', 'See progress'), () => { chosen = id; go('progress') })))
  return nodes
}

/* ---------- التمرين الشغال ---------- */
let wake = null
async function keepAwake(on) {
  try {
    if (!on) { await wake?.release(); wake = null } else if (!wake || wake.released) wake = await navigator.wakeLock?.request('screen')
  } catch { /* مب مدعوم */ }
}
function begin(d, light = false) {
  const start = () => {
    db.open = { type: d.type, n: d.n, light, start: Date.now(), at: 0, done: {}, items: structuredClone(light ? P.lighter(d.items) : d.items) }
    draft = null
    save()
    go('workout')
  }
  if (!db.open || !Object.values(db.open.done).some((s) => s.length)) return start()
  confirmSheet(T('عندك تمرين مفتوح', 'You have an open workout'), T(`تبي تنهي ${title(db.open)} وتحفظه وتبدأ اليديد؟`, `Finish and save ${title(db.open)}, then start the new one?`), T('احفظه وابدأ اليديد', 'Save it and start'), () => { store(); start() })
}
let draft = null // { id, n, kg, reps } القيم قبل ما يضغط "خلصت"
function drawWorkout() {
  const o = db.open, x = o.items[o.at], done = o.done[x.id] ?? [], n = done.length, hint = P.suggest(db.logs, x, o.light), timed = MOVES[x.id].timed
  const last = hint.last
  if (draft?.id !== x.id || draft.n !== n) {
    const before = done.at(-1)
    draft = { id: x.id, n, kg: before?.kg ?? hint.kg, reps: before?.reps ?? hint.reps }
  }
  const left = () => o.items.findIndex((y, i) => i !== o.at && (o.done[y.id]?.length ?? 0) < y.sets)
  const to = (i) => { o.at = i; save(); draw(); scrollTo(0, 0) }
  drawStage(x.id, {
    back: () => go('home'), goal: range(x),
    side: [iconButton('swap', T('بدّل التمرين', 'Swap'), () => swapSheet(x.id, new Set(o.items.map((y) => y.id)), (id) => {
      const fresh = { ...P.target(id, db.answers, x.rest > 75), sets: x.sets }
      // اللي انسوى يبقى مسجل، والبديل ياخذ الباقي
      if (n) { x.sets = n; fresh.sets = Math.max(1, P.target(x.id, db.answers, false).sets - n); o.items.splice(++o.at, 0, fresh) } else o.items[o.at] = fresh
      save(); draw()
    })), iconButton('list', T('قائمة التمارين', 'Exercise list'), () => sheet(title(o), ...o.items.map((y, i) => item(y.id, `${o.done[y.id]?.length ?? 0}/${y.sets} ${T('مجاميع', 'sets')}`, () => { closeSheet(); to(i) }, i === o.at ? el('small', { textContent: T('الحين', 'Now') }) : ''))))],
    dots: el('div', { className: 'dots' }, o.items.map((y, i) => el('i', { className: (o.done[y.id]?.length ?? 0) >= y.sets ? 'on' : i === o.at ? 'at' : '' }))),
  })
  const why = { first: P.weighted(x.id) ? T(`أول مرة؟ اختار وزن تقدر تسوي فيه ${x.hi} وباقي لك عدتين.`, `First time? Pick a weight you could lift ${x.hi} times with two reps left.`) : T('أول مرة؟ ركز على الحركة الصحيحة.', 'First time? Focus on clean form.'),
    up: P.assisted(x.id) ? T('كملت كل عداتك آخر مرة. نقّص المساعدة شوي.', 'You hit every rep last time. Use a little less help.') : T('كملت كل عداتك آخر مرة. زدنا الوزن شوي.', 'You hit every rep last time. We added a little weight.'),
    more: T('كملت كل عداتك آخر مرة. زيد شوي اليوم.', 'You hit every rep last time. Do a little more today.'), same: T('نفس وزن آخر مرة. حاول تزيد عدة.', 'Same weight as last time. Try one more rep.'), light: T('نسخة خفيفة: وزن أقل ومجاميع أقل.', 'Light version: less weight, fewer sets.') }[hint.why]
  const nodes = []
  if (n < x.sets) {
    const loads = el('small')
    const showPlates = () => {
      const p = P.plates(x.id, draft.kg)
      loads.textContent = p ? p.list.length ? T(`بار ${p.bar} كيلو، وكل جهة: `, `${p.bar} kg bar, each side: `) + p.list.join(' + ') : T(`البار بروحه (${p.bar} كيلو)`, `Empty bar (${p.bar} kg)`) : ''
      loads.hidden = !p
    }
    const box = (key, name, step, max) => {
      const input = el('input', { id: `in-${key}`, type: 'text', inputMode: 'decimal', value: draft[key], maxLength: 6, oninput: () => { draft[key] = Math.min(max, Math.max(0, num(input.value))); showPlates() }, onfocus: () => input.select(), onblur: () => { input.value = draft[key] } })
      const move = (by) => () => { draft[key] = Math.max(0, Math.min(max, Math.round((draft[key] + by) * 100) / 100)); input.value = draft[key]; showPlates() }
      return el('div', { className: 'num' }, el('label', { htmlFor: `in-${key}`, textContent: name }), el('div', {}, button('−', move(-step), { className: 'sq', ariaLabel: `${name} −${step}` }), input, button('+', move(step), { className: 'sq', ariaLabel: `${name} +${step}` })))
    }
    showPlates()
    const warm = !n && o.at === 0 && !o.light && P.weighted(x.id) && hint.kg >= 20 && !P.assisted(x.id)
    nodes.push(card(
      el('div', { className: 'row' }, el('h2', { textContent: T(`المجموعة ${n + 1} من ${x.sets}`, `Set ${n + 1} of ${x.sets}`) }), last ? el('small', { textContent: `${T('آخر مرة', 'Last')}: ${setText(x.id, last[n] ?? last.at(-1))}` }) : ''),
      n ? '' : el('p', { className: 'tip', textContent: why }),
      warm ? el('p', { className: 'tip', textContent: T(`إحماء قبل: ${kgText(Math.round(hint.kg * 0.2) * 2.5)} × 8، وبعدها ${kgText(Math.round(hint.kg * 0.3) * 2.5)} × 4`, `Warm up first: ${kgText(Math.round(hint.kg * 0.2) * 2.5)} × 8, then ${kgText(Math.round(hint.kg * 0.3) * 2.5)} × 4`) }) : '',
      el('div', { className: `boxes${timed ? ' one' : ''}` }, timed ? '' : box('kg', P.assisted(x.id) ? T('المساعدة (كيلو)', 'Help (kg)') : P.weighted(x.id) ? T('الوزن (كيلو)', 'Weight (kg)') : T('وزن زيادة (كيلو)', 'Added weight (kg)'), P.bump(x.id) === 2 ? 1 : 2.5, 999), box('reps', timed ? T('الثواني', 'Seconds') : T('العدات', 'Reps'), timed ? 5 : 1, 999)), loads,
      button(T('خلصت المجموعة', 'Set done'), () => logSet(x, hint), { className: 'main' })))
  } else {
    const next = left()
    nodes.push(card(el('h2', { textContent: T('خلصت هالتمرين', 'Exercise done') }),
      next < 0 ? button(T('أنهِ التمرين', 'Finish workout'), finish, { className: 'main' }) : button(`${T('اللي بعده', 'Next')}: ${nameOf(o.items[nextAfter()].id)}`, () => to(nextAfter()), { className: 'main' }),
      button(T('زيد مجموعة', 'Add a set'), () => { x.sets++; save(); draw() }, { disabled: x.sets >= 10 })))
  }
  if (n) nodes.push(card(el('h3', { textContent: T('اللي سويته. اضغط على المجموعة عشان تمسحها.', 'Done so far. Tap a set to remove it.') }), el('div', { className: 'done' }, done.map((s, i) => button(`${i + 1}. ${setText(x.id, s)}`, () => { done.splice(i, 1); draft = null; save(); draw() }, { ariaLabel: `${T('امسح', 'Remove')} ${setText(x.id, s)}` })))))
  nodes.push(howCard(x.id), button(T('أنهِ التمرين الحين', 'End workout now'), () => Object.values(o.done).some((s) => s.length) ? left() < 0 && n >= x.sets ? finish() : confirmSheet(T('باقي لك مجاميع', 'You have sets left'), T('نحفظ اللي سويته وننهي التمرين؟', 'Save what you did and end the workout?'), T('احفظ وأنهِ', 'Save and end'), finish) : confirmSheet(T('ما سجلت شي', 'Nothing logged'), T('نسكر التمرين بدون حفظ؟', 'Close this workout without saving?'), T('سكّره', 'Close it'), () => { db.open = null; stopRest(); save(); go('home') })))
  return nodes
}
/** أول تمرين ناقص بعد الحالي، وإلا أول ناقص من البداية. */
function nextAfter() {
  const o = db.open, short = (i) => (o.done[o.items[i].id]?.length ?? 0) < o.items[i].sets
  const all = o.items.map((_, i) => i).filter(short)
  return all.find((i) => i > o.at) ?? all[0]
}
const beats = (id, s, before) => before.count > 0 && !P.assisted(id) && (s.kg > before.kg || (P.oneRep(s) > before.one + 0.01 && before.one > 0) || (!before.kg && !s.kg && s.reps > before.reps))
function logSet(x) {
  if (!draft.reps) return toast(MOVES[x.id].timed ? T('اكتب الثواني أول', 'Enter the seconds first') : T('اكتب العدات أول', 'Enter the reps first'))
  const o = db.open, done = (o.done[x.id] ??= []), s = { kg: MOVES[x.id].timed ? 0 : draft.kg, reps: Math.round(draft.reps) }
  const before = P.best([...db.logs, { items: { [x.id]: done } }], x.id), old = P.best(db.logs, x.id)
  done.push(s)
  if (old.count && beats(x.id, s, before)) { toast(`${T('رقم يديد لك', 'New personal best')}: ${setText(x.id, s)}`); navigator.vibrate?.([80, 60, 80]) }
  const more = done.length < x.sets || nextAfter() !== undefined
  // ينتقل بروحه للتمرين اللي بعده وقت الراحة
  if (done.length >= x.sets && nextAfter() !== undefined) o.at = nextAfter()
  navigator.storage?.persist?.().catch(() => {})
  save()
  if (more) startRest(x.rest)
  draw()
}
function store() {
  const o = db.open, items = Object.fromEntries(Object.entries(o.done).filter(([, s]) => s.length))
  const l = { date: isoDate(new Date(o.start)), at: o.start, type: o.type, n: o.n, min: Math.min(300, Math.max(1, Math.round((Date.now() - o.start) / 60000))), light: o.light, items }
  const before = [...db.logs]
  db.logs.push(l)
  db.open = null
  stopRest()
  save()
  return { l, records: Object.keys(items).filter((id) => items[id].some((s) => beats(id, s, P.best(before, id)))) }
}
function finish() {
  const { l, records } = store()
  go('home')
  doneSheet(l, records)
}
async function doneSheet(l, records) {
  const canvas = await shareCard(l, records)
  sheet(T('كفو، خلصت', 'Well done'), canvas,
    records.length ? el('p', {}, el('b', { textContent: `${T('أرقام يديدة', 'New bests')}: ` }), records.map(nameOf).join(comma())) : '',
    button(T('شارك الصورة', 'Share the picture'), () => canvas.toBlob((b) => give(new File([b], `haqwa-${l.date}.png`, { type: 'image/png' }))), { className: 'main' }), button(T('تم', 'Done'), closeSheet))
}
/** صورة ستوري 1080×1920 */
async function shareCard(l, records) {
  const c = el('canvas', { width: 1080, height: 1920, className: 'share', role: 'img', ariaLabel: T('ملخص التمرين', 'Workout summary') }), g = c.getContext('2d'), a = S.ACCENTS[db.accent], rtl = db.lang === 'ar'
  await Promise.all(['800 90px Alexandria', '500 40px Alexandria'].map((f) => document.fonts.load(f, 'هقوه Haqwa').catch(() => {})))
  const x = rtl ? 990 : 90
  g.fillStyle = a; g.fillRect(0, 0, 1080, 1920)
  const write = (text, y, size, weight = 800, at = x, align = rtl ? 'right' : 'left', dir = rtl ? 'rtl' : 'ltr') => { g.font = `${weight} ${size}px Alexandria, Tahoma, sans-serif`; g.textAlign = align; g.direction = dir; g.fillText(text, at, y, 900) }
  g.fillStyle = '#0a0b0f'
  write('HAQWA', 190, 84, 800, 540, 'center', 'ltr')
  write(title(l), 1130, 130)
  write(dateText(l.date), 1210, 44, 500)
  const stats = [[l.min, T('دقيقة', 'minutes')], [setsIn([l]), T('مجموعة', 'sets')], [Math.round(P.volume(l)).toLocaleString('en'), T('كيلو', 'kg')]]
  stats.forEach(([n, name], i) => { const at = rtl ? 990 - i * 310 : 90 + i * 310; write(String(n), 1420, 96, 800, at); write(name, 1490, 42, 500, at) })
  if (records.length) write(`${T('رقم يديد', 'New best')}: ${nameOf(records[0])}`, 1620, 46, 700)
  write('Live up to it', 1800, 54, 800, 540, 'center', 'ltr')
  const i = IDS.indexOf(Object.keys(l.items)[0]), image = new Image()
  image.src = 'data/thumbs.webp'
  try { await image.decode(); g.imageSmoothingQuality = 'high'; g.drawImage(image, (i % 12) * 200, Math.floor(i / 12) * 200, 200, 200, 190, 260, 700, 700) } catch { /* بدون صورة */ }
  return c
}

/* ---------- الراحة ---------- */
let end = 0, timer = 0, sound = null
function startRest(seconds) {
  try { sound ??= new AudioContext(); sound.resume() } catch { /* بدون صوت */ }
  end = Date.now() + seconds * 1000
  clearInterval(timer)
  timer = setInterval(tick, 250)
  const clock = el('b', { id: 'clock' })
  $('rest').replaceChildren(el('p', {}, T('راحة', 'Rest'), clock), button('+15', () => { end += 15000; tick() }, { dir: 'ltr', ariaLabel: T('زيد 15 ثانية', 'Add 15 seconds') }), button(T('تخطي', 'Skip'), stopRest))
  $('rest').hidden = false
  tick()
}
function stopRest() { clearInterval(timer); $('rest').hidden = true }
function tick() {
  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000))
  $('clock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
  if (left) return
  stopRest()
  navigator.vibrate?.(300)
  if (!sound) return
  const beep = sound.createOscillator(), gain = sound.createGain()
  gain.gain.value = 0.15
  beep.connect(gain).connect(sound.destination)
  beep.start(); beep.stop(sound.currentTime + 0.35)
}

/* ---------- تقدمي ---------- */
let chosen = ''
/** خط واحد مع قراءة باللمس والأسهم. points: [{ date, v, text }] */
function chart(points, label) {
  const ns = 'http://www.w3.org/2000/svg', W = 440, H = 190, L = 42, R = 14, B = 26, top = 12
  const make = (tag, at, text) => { const e = document.createElementNS(ns, tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; return e }
  const svg = make('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', tabindex: 0, 'aria-label': label })
  const vs = points.map((p) => p.v), lo = Math.min(...vs), hi = Math.max(...vs), gap = [1, 2, 5, 10, 20, 50, 100].find((s) => (hi - lo) / s <= 3) ?? 200
  const min = Math.max(0, Math.floor(lo / gap) * gap - (lo === hi ? gap : 0)), max = Math.ceil(hi / gap) * gap + (lo === hi ? gap : 0)
  const t0 = +asDate(points[0].date), t1 = +asDate(points.at(-1).date)
  const x = (p) => t0 === t1 ? (L + W - R) / 2 : L + 6 + (W - L - R - 12) * (asDate(p.date) - t0) / (t1 - t0), y = (v) => top + (H - top - B) * (1 - (v - min) / (max - min))
  for (let v = min; v <= max; v += gap) svg.append(make('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'g' }), make('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end', direction: 'ltr' }, v))
  const short = (p) => `\u2068${dateText(p.date, { day: 'numeric', month: 'short' })}\u2069`
  svg.append(make('text', { x: L, y: H - 6, 'text-anchor': 'start', direction: 'ltr' }, short(points[0])))
  if (t0 !== t1) svg.append(make('text', { x: W - R, y: H - 6, 'text-anchor': 'end', direction: 'ltr' }, short(points.at(-1))))
  const line = make('line', { y1: top, y2: H - B, class: 'x' })
  svg.append(line, make('polyline', { points: points.map((p) => `${x(p)},${y(p.v)}`).join(' '), class: 'l' }))
  const dots = points.map((p) => make('circle', { cx: x(p), cy: y(p.v), r: 4.5 }))
  svg.append(...dots)
  const read = el('small', { role: 'status' })
  let at = 0
  const show = (i) => { at = Math.max(0, Math.min(points.length - 1, i)); dots.forEach((d, k) => d.setAttribute('r', k === at ? 7 : 4.5)); line.setAttribute('x1', x(points[at])); line.setAttribute('x2', x(points[at])); read.textContent = `${dateText(points[at].date, { weekday: 'long', day: 'numeric', month: 'long' })}: ${points[at].text}` }
  const near = (e) => { const box = svg.getBoundingClientRect(), px = (e.clientX - box.left) * W / box.width; show(points.reduce((b, p, i) => Math.abs(x(p) - px) < Math.abs(x(points[b]) - px) ? i : b, 0)) }
  svg.onpointerdown = svg.onpointermove = near
  svg.onkeydown = (e) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); show(at + by) } }
  show(points.length - 1)
  return [svg, read]
}
function drawProgress() {
  const nodes = [el('h1', { textContent: T('تقدمي', 'Progress') })], logs = db.logs, week = logsIn(weekDates())
  if (!logs.length) nodes.push(card(el('h2', { textContent: T('سجلك يبدأ من أول تمرين', 'Your log starts with one workout') }), el('p', { className: 'soft', textContent: T('خلص تمرين واحد وبيطلع لك هني كل شي سويته.', 'Finish one workout and it will show here.') })))
  else {
    nodes.push(card(el('div', { className: 'stats' }, [[logs.length, T('تمارين', 'Workouts')], [streak(), T('أسابيع ورا بعض', 'Week streak')], [setsIn(logs).toLocaleString('en'), T('مجاميع', 'Sets')]].map(([n, name]) => el('div', {}, el('b', { textContent: n }), el('span', { textContent: name }))))))
    const ids = [...new Set(logs.flatMap((l) => Object.keys(l.items)))], often = (id) => logs.filter((l) => l.items[id]).length
    if (!ids.includes(chosen)) chosen = ids.reduce((a, b) => often(b) > often(a) ? b : a)
    const heavy = P.best(logs, chosen).kg > 0, byDay = new Map()
    for (const l of logs) for (const s of l.items[chosen] ?? []) { const old = byDay.get(l.date), v = heavy ? s.kg : s.reps; if (!old || v > old.v || (v === old.v && s.reps > old.s.reps)) byDay.set(l.date, { date: l.date, v, s, text: setText(chosen, s) }) }
    const one = P.best(logs, chosen).one
    nodes.push(card(el('h3', { textContent: heavy ? T('أعلى وزن في كل تمرين', 'Heaviest set each day') : T('أكثر عدات في كل تمرين', 'Most reps each day') }),
      el('select', { id: 'which', ariaLabel: T('التمرين', 'Exercise'), onchange: (e) => { chosen = e.target.value; draw(); $('which').focus() } }, ids.map((id) => el('option', { value: id, textContent: nameOf(id), selected: id === chosen }))),
      ...chart([...byDay.values()], nameOf(chosen)), one && !P.assisted(chosen) ? el('small', { textContent: T(`تقدير أعلى وزن لعدة وحدة: ${kgText(Math.round(one))}`, `Estimated one-rep max: ${kgText(Math.round(one))}`) }) : ''))
  }
  const count = Object.keys(GROUPS).filter((k) => k !== 'cardio').map((k) => [k, week.reduce((s, l) => s + Object.entries(l.items).reduce((n, [id, x]) => n + (MOVES[id].group === k ? x.length : 0), 0), 0)])
  const goal = Object.fromEntries(count.map(([k]) => [k, db.plan.reduce((s, d) => s + d.items.reduce((n, i) => n + (MOVES[i.id].group === k ? i.sets : 0), 0), 0)]))
  nodes.push(card(el('h3', { textContent: T('مجاميع كل عضلة هالأسبوع، من اللي في جدولك', 'Sets per muscle this week, out of your plan') }), el('div', { className: 'bars' }, count.filter(([k, n]) => n || goal[k]).map(([k, n]) => el('div', {}, el('span', { textContent: pick(GROUPS[k]) }), meter(n / (goal[k] || n)), el('b', { dir: 'ltr', textContent: `${n}/${goal[k]}` }))))))
  const weight = el('input', { id: 'body', type: 'text', inputMode: 'decimal', maxLength: 5, placeholder: db.body.length ? String(db.body.at(-1).kg) : '75', ariaLabel: T('وزنك اليوم بالكيلو', 'Your weight today in kg') })
  nodes.push(card(el('h3', { textContent: T('وزن جسمك (كيلو)', 'Body weight (kg)') }), el('div', { className: 'row' }, weight, button(T('سجل', 'Save'), () => {
    const kg = num(weight.value)
    if (kg < 20 || kg > 400) return toast(T('اكتب وزنك بالكيلو', 'Enter your weight in kg'))
    db.body = [...db.body.filter((b) => b.date !== S.today()), { date: S.today(), kg }]
    save(); draw(); toast(T('تسجل', 'Saved'))
  })), ...db.body.length ? chart(db.body.map((b) => ({ date: b.date, v: b.kg, text: kgText(b.kg) })), T('وزن الجسم', 'Body weight')) : [], db.body.length ? button(T('امسح آخر قراءة', 'Remove the last entry'), () => confirmSheet(T('تمسح القراءة؟', 'Remove this entry?'), `${dateText(db.body.at(-1).date)}: ${kgText(db.body.at(-1).kg)}`, T('امسحها', 'Remove'), () => { db.body.pop(); save(); draw() })) : ''))
  if (logs.length) nodes.push(el('h2', { textContent: T('تمارينك السابقة', 'Past workouts') }), ...logs.toReversed().slice(0, shownLogs).map((l) => card(
    el('div', { className: 'row' }, el('div', {}, el('b', { textContent: title(l) + (l.light ? ` (${T('خفيف', 'light')})` : '') }), el('br'), el('small', { textContent: dateText(l.date) + (l.min ? `${comma()}${minText(l.min)}` : '') })), button(T('امسح', 'Delete'), () => confirmSheet(T('تمسح هالتمرين؟', 'Delete this workout?'), `${title(l)}${comma()}${dateText(l.date)}. ${T('ما تقدر ترجعه بعدين.', 'This cannot be undone.')}`, T('امسحه', 'Delete it'), () => { db.logs.splice(db.logs.indexOf(l), 1); save(); draw() }), { className: 'bad' })),
    ...Object.entries(l.items).map(([id, sets]) => item(id, sets.map((s) => setText(id, s)).join(comma()), () => go(`move/${id}`))))),
  logs.length > shownLogs ? button(T('طلّع أكثر', 'Show more'), () => { shownLogs += 20; draw() }) : '')
  return nodes
}
let shownLogs = 10

/* ---------- التنقل ---------- */
const go = (to) => { if (location.hash === `#${to}`) draw(); else location.hash = to }
function drawNav(view) {
  const link = (to, name, text) => el('a', { href: `#${to}`, ...view === to && { 'aria-current': 'page' } }, icon(name), text)
  $('nav').ariaLabel = T('الصفحات', 'Pages')
  $('nav').replaceChildren(link('home', 'home', T('الرئيسية', 'Home')), link('plan', 'plan', T('الجدول', 'Plan')),
    el('button', { type: 'button', ariaLabel: db.open ? T('كمّل التمرين', 'Continue workout') : T('ابدأ التمرين', 'Start workout'), onclick: () => { const next = nextDay(); db.open ? go('workout') : next ? begin(next.d) : go('plan') } }, icon('play')),
    link('moves', 'moves', T('التمارين', 'Exercises')), link('progress', 'chart', T('تقدمي', 'Progress')))
}
const VIEWS = { welcome: drawWelcome, ask: drawAsk, home: drawHome, plan: drawPlan, moves: drawMoves, progress: drawProgress, workout: drawWorkout, move: drawMove }
function draw() {
  let [view, id] = location.hash.slice(1).split('/')
  if (view === 'ask' && !ask) view = ''
  if (view === 'workout' && !db.open) view = ''
  if (!Object.hasOwn(VIEWS, view) || (view === 'move' && !Object.hasOwn(MOVES, id))) view = 'home'
  if (!db.plan.length && !['ask', 'move', 'workout'].includes(view)) view = 'welcome'
  document.documentElement.lang = db.lang
  document.documentElement.dir = T('rtl', 'ltr')
  document.documentElement.style.setProperty('--a', S.ACCENTS[db.accent])
  document.querySelector('meta[name=theme-color]').content = view === 'welcome' ? S.ACCENTS[db.accent] : '#0a0b0f'
  document.body.className = view === 'welcome' ? 'welcome' : ''
  if (view !== 'moves') adding = null
  const stage = view === 'workout' || view === 'move'
  if (player) { player.setColors(S.ACCENTS[db.accent], null); if (!stage) player.pause(); else if ($('stage').hidden) player.play() }
  if (!stage) $('stage').hidden = true
  $('view').className = view === 'ask' ? 'ask' : ''
  $('view').replaceChildren(...VIEWS[view](id).filter((k) => k !== ''))
  if (stage) drawMistakes()
  $('nav').hidden = stage || view === 'welcome' || view === 'ask'
  drawNav(view)
  keepAwake(view === 'workout')
}
addEventListener('hashchange', () => { if (location.hash !== '#plan') editing = -1; if ($('sheet').open) closeSheet(); draw(); scrollTo(0, 0) })
document.addEventListener('visibilitychange', () => { if (!document.hidden && location.hash === '#workout') keepAwake(true) })
if (S.carried) save()
draw()
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {})
