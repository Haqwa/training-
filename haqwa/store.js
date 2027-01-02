// كل شي محفوظ في المتصفح. أي بيانات تدخل (من الجهاز أو نسخة) تتنظف هني.
import { isoDate, num, sessions } from '../history.js'
import { MOVES, SPLITS, TYPES } from './data.js'
import { target } from './plan.js'

const KEY = 'haqwa-gym-v1'
const DATE = /^\d{4}-\d\d-\d\d$/
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k)
const within = (v, lo, hi, other) => Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : other
const one = (v, list, other) => list.includes(v) ? v : other
const list = (v) => Array.isArray(v) ? v : []

export const ACCENTS = { lime: '#c9f84f', sand: '#f0c988', sky: '#7cd5ff', white: '#f4f5f2' }
export const answers = () => ({ place: 'gym', tools: [], goal: 'size', level: 'new', days: [0, 2, 4], time: 45, split: 'full', focus: '' })
function cleanAnswers(a) {
  const base = answers()
  const days = [...new Set(list(a?.days).filter((d) => Number.isInteger(d) && d >= 0 && d < 7))].slice(0, 6)
  return {
    place: one(a?.place, ['gym', 'home'], base.place), tools: list(a?.tools).filter((x) => ['db', 'bench', 'kb', 'band', 'trx', 'pullbar'].includes(x)),
    goal: one(a?.goal, ['size', 'strong', 'lean'], base.goal), level: one(a?.level, ['new', 'mid', 'pro'], base.level), time: one(a?.time, [30, 45, 60], base.time),
    days: days.length > 1 ? days : base.days, split: one(a?.split, Object.keys(SPLITS), base.split), focus: one(a?.focus, ['', 'chest', 'back', 'shoulders', 'legs', 'hams', 'arms', 'core'], ''),
  }
}
const cleanItem = (x, a) => {
  const t = target(x.id, a, false)
  const lo = Math.round(within(x.lo, 1, 300, t.lo))
  return { id: x.id, sets: Math.round(within(x.sets, 1, 10, t.sets)), lo, hi: Math.max(lo, Math.round(within(x.hi, 1, 300, t.hi))), rest: Math.round(within(x.rest, 15, 600, t.rest)) }
}
const cleanItems = (items, a) => list(items).filter((x) => own(MOVES, x?.id)).map((x) => cleanItem(x, a))
const cleanSets = (sets) => list(sets).slice(0, 20).map((s) => ({ kg: within(s?.kg, 0, 999, 0), reps: Math.round(within(s?.reps, 0, 999, 0)) }))
function cleanPlan(plan, a) {
  const days = list(plan).filter((d) => own(TYPES, d?.type) && Number.isInteger(d.day) && d.day >= 0 && d.day < 7)
  return days.map((d) => ({ day: d.day, n: Math.round(within(d.n, 1, 9, 1)), type: d.type, items: cleanItems(d.items, a) })).sort((x, y) => x.day - y.day)
}
function cleanLog(l) {
  if (!DATE.test(l?.date)) return null
  const items = {}
  for (const [id, sets] of Object.entries(l.items ?? {})) if (own(MOVES, id) && cleanSets(sets).length) items[id] = cleanSets(sets)
  if (!Object.keys(items).length) return null
  return { date: l.date, at: within(l.at, 0, 1e14, 0), type: own(TYPES, l.type) ? l.type : '', n: Math.round(within(l.n, 1, 9, 1)), min: Math.round(within(l.min, 0, 1000, 0)), light: l.light === true, items }
}
const cleanLogs = (logs) => list(logs).map(cleanLog).filter(Boolean).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.at - b.at)
const cleanBody = (body) => [...new Map(list(body).filter((b) => DATE.test(b?.date) && b.kg > 0 && b.kg < 500).map((b) => [b.date, { date: b.date, kg: +b.kg }])).values()].sort((a, b) => a.date < b.date ? -1 : 1)

function clean(s) {
  const a = cleanAnswers(s?.answers)
  const open = s?.open && cleanItems(s.open.items, a).length ? {
    type: own(TYPES, s.open.type) ? s.open.type : 'full', n: Math.round(within(s.open.n, 1, 9, 1)), light: s.open.light === true, start: within(s.open.start, 0, 1e14, Date.now()),
    items: cleanItems(s.open.items, a), done: Object.fromEntries(Object.entries(s.open.done ?? {}).filter(([id]) => own(MOVES, id)).map(([id, sets]) => [id, cleanSets(sets)])),
  } : null
  if (open) open.at = Math.round(within(s.open.at, 0, open.items.length - 1, 0))
  return {
    name: String(s?.name ?? '').slice(0, 20), lang: one(s?.lang, ['ar', 'en'], 'ar'), sex: one(s?.sex, ['male', 'female'], 'male'), accent: one(s?.accent, Object.keys(ACCENTS), 'lime'),
    answers: a, plan: cleanPlan(s?.plan, a), logs: cleanLogs(s?.logs), open, body: cleanBody(s?.body),
  }
}

/** أوزان البرنامج الأول، إذا كان مستخدمه على نفس الجهاز. */
function oldLogs() {
  try {
    const old = JSON.parse(localStorage.getItem('tamreeni-v1') ?? '{}')
    return [...sessions(old.logs ?? {})].map(([date, moves]) => ({ date, items: Object.fromEntries([...moves].map(([id, sets]) => [id, sets.map((s) => ({ kg: num(s.kg), reps: num(s.reps) }))])) }))
  } catch { return [] }
}
let raw = null
export let blocked = false
try { raw = JSON.parse(localStorage.getItem(KEY)) } catch (error) { blocked = !(error instanceof SyntaxError) }
export const db = clean(raw ?? { logs: oldLogs() })
export const carried = raw ? 0 : db.logs.length
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); blocked = false } catch { blocked = true }
}
export const today = () => isoDate(new Date())
/** يزيد النسخة على الموجود. يرجع عدد التمارين اللي انزادت، أو null إذا النسخة غلط. */
export function restore(text) {
  let data
  try { data = JSON.parse(text) } catch { return null }
  if (data?.app !== 'haqwa-gym') return null
  const next = clean(data)
  const have = new Set(db.logs.map((l) => `${l.date}|${l.at}|${JSON.stringify(l.items)}`))
  const extra = next.logs.filter((l) => !have.has(`${l.date}|${l.at}|${JSON.stringify(l.items)}`))
  db.logs = cleanLogs([...db.logs, ...extra])
  db.body = cleanBody([...next.body, ...db.body])
  if (next.plan.length) { db.plan = next.plan; db.answers = next.answers }
  db.name ||= next.name
  save()
  return extra.length
}
export const backup = () => JSON.stringify({ app: 'haqwa-gym', ...db, open: null })
