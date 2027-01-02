// بناء الجدول والحسابات. ما فيه شي يخص الشاشة.
import { BEST, BIG, HARD, MOVES, SLOTS, SPLITS, TYPES } from './data.js'

const GYM = ['bar', 'db', 'cable', 'machine', 'gym', 'bench', 'pullbar', 'kb', 'bw']
/** الأدوات الموجودة عند الشخص. */
export const gear = (a) => new Set(a.place === 'gym' ? GYM : ['bw', ...a.tools])
export const fits = (id, have) => MOVES[id].need.every((n) => have.has(n))
const LEGS = ['quads', 'hams', 'calves'], ARMS = ['biceps', 'triceps']
export const inFocus = (group, focus) => focus === 'legs' ? LEGS.includes(group) : focus === 'arms' ? ARMS.includes(group) : group === focus

/** أنسب تقسيم لعدد الأيام. كل يوم عضلة يحتاج أدوات كافية. */
export function bestSplit(a) {
  const best = BEST[a.days.length]
  return best === 'bro' && a.place !== 'gym' ? 'ul' : best
}
export const splitsFor = (a) => Object.keys(SPLITS).filter((k) => a.days.length >= SPLITS[k].min)

/** المجاميع والعدات على الهدف والخبرة والوقت. */
export function target(id, a, big) {
  const m = MOVES[id], fresh = a.level === 'new'
  let sets = big ? (a.time === 60 && !fresh ? 4 : 3) : a.time === 30 || fresh ? 2 : 3
  if (inFocus(m.group, a.focus)) sets++
  let range
  if (m.timed) range = m.group === 'cardio' ? [30, 45] : fresh ? [20, 40] : [30, 60]
  else if (m.group === 'core') range = [10, 15]
  else if (!weighted(id)) range = fresh ? [6, 12] : [8, 15]
  else if (a.goal === 'strong') range = big ? (fresh ? [6, 10] : [4, 6]) : [8, 12]
  else if (a.goal === 'lean') range = big ? [10, 12] : [12, 15]
  else range = big ? [8, 12] : [10, 15]
  const rest = a.goal === 'strong' && big ? 150 : a.goal === 'lean' ? (big ? 75 : 45) : big ? 120 : 75
  return { id, sets, lo: range[0], hi: range[1], rest: m.group === 'cardio' ? 30 : rest }
}
/** تمارين وزنها يتسجل بالكيلو. */
export const weighted = (id) => MOVES[id].need.some((n) => ['bar', 'db', 'cable', 'machine', 'kb'].includes(n)) && !['parallel-bar-dips', 'back-extension', 'prone-y-t-raises'].includes(id)
/** الوزن الزايد يسهّلها، فما تدخل في الأرقام القياسية. */
export const assisted = (id) => id === 'machine-assisted-pull-up'

const CAP = { 30: 4, 45: 6, 60: 8 }
const MORE = { upper: 'chest2 rear', lower: 'quad glute', push: 'rear', pull: 'trap core', legs: 'core lunge', full: 'biceps triceps side', chest: 'triceps', back: 'rear biceps', shoulders: 'rear core', arms: '' }

function makeDay(type, a, have, week) {
  const today = new Set(), items = []
  const add = (slot) => {
    const options = SLOTS[slot].filter((id) => fits(id, have) && !today.has(id))
    if (!options.length) return
    // البادي ما نعطيه الصعب إلا إذا ما في غيره، ونبدّل بين الأيام
    const cost = (id, i) => i + (week.has(id) ? 2.5 : 0) + (a.level === 'new' && HARD.has(id) ? 50 : 0)
    const id = options.map((id) => [cost(id, SLOTS[slot].indexOf(id)), id]).sort((x, y) => x[0] - y[0])[0][1]
    today.add(id)
    week.add(id)
    items.push(target(id, a, BIG.has(slot)))
  }
  const slots = [...TYPES[type][2].split(' '), ...MORE[type].split(' ').filter(Boolean)]
  for (const slot of slots) if (items.length < CAP[a.time]) add(slot)
  for (const slot of ['core', 'cardio', 'core']) if (items.length < 4) add(slot)
  if (a.goal === 'lean' && items.length < CAP[a.time] + 1) add('cardio')
  return { type, items }
}
export function makePlan(a) {
  const have = gear(a), week = new Set(), cycle = SPLITS[a.split].days, seen = {}
  return [...a.days].sort((x, y) => x - y).map((day, i) => {
    const type = cycle[i % cycle.length]
    seen[type] = (seen[type] ?? 0) + 1
    return { day, n: seen[type], ...makeDay(type, a, have, week) }
  })
}
export const minutes = (items) => Math.round(items.reduce((s, x) => s + x.sets * (40 + x.rest) + 45, 300) / 60)
export const countSets = (items) => items.reduce((s, x) => s + x.sets, 0)

/** بدايل نفس الحركة أول، وبعدها نفس العضلة. */
export function swaps(id, have, used) {
  const same = Object.values(SLOTS).filter((s) => s.includes(id)).flat()
  const group = Object.keys(MOVES).filter((m) => MOVES[m].group === MOVES[id].group)
  return [...new Set([...same, ...group])].filter((m) => m !== id && !used.has(m) && fits(m, have))
}

/** نسخة أخف ليوم التعب: أول ٤ تمارين ونص المجاميع تقريباً. */
export const lighter = (items) => items.slice(0, 4).map((x) => ({ ...x, sets: Math.max(1, Math.ceil(x.sets / 2)) }))

/* ---------- الأوزان ---------- */
/** أقصى وزن تقديري لعدة وحدة (معادلة Epley). فوق ١٢ عدة التقدير ضعيف. */
export const oneRep = (s) => s.kg > 0 && s.reps > 0 && s.reps <= 12 ? s.reps === 1 ? s.kg : s.kg * (1 + s.reps / 30) : 0
export const lastTime = (logs, id) => logs.findLast((l) => l.items[id]?.length && !l.light)
export function best(logs, id) {
  const sets = logs.flatMap((l) => l.items[id] ?? [])
  return { kg: Math.max(0, ...sets.map((s) => s.kg)), one: Math.max(0, ...sets.map(oneRep)), reps: Math.max(0, ...sets.map((s) => s.reps)), count: sets.length }
}
const stepFor = (id) => ['quads', 'hams'].includes(MOVES[id].group) && !MOVES[id].need.includes('db') ? 5 : MOVES[id].need.includes('db') ? 2 : 2.5
export const bump = stepFor
/** شنو تحط اليوم: زيد الوزن إذا وصلت أعلى العدات في كل مجاميعك. why: first | up | more | same */
export function suggest(logs, x, light) {
  const last = lastTime(logs, x.id)?.items[x.id]
  if (!last) return { kg: 0, reps: x.lo, why: 'first' }
  const kg = Math.max(...last.map((s) => s.kg)), at = last.filter((s) => s.kg === kg)
  if (light) return { kg: Math.floor(kg * 0.8 * 2) / 2, reps: x.lo, why: 'light', last }
  const full = last.length >= Math.min(2, x.sets) && at.length === last.length && last.every((s) => s.reps >= x.hi)
  if (full && weighted(x.id) && kg) return { kg: assisted(x.id) ? Math.max(0, kg - 2.5) : kg + stepFor(x.id), reps: x.lo, why: 'up', last }
  if (full) return { kg, reps: last[0].reps + (MOVES[x.id].timed ? 5 : 1), why: 'more', last }
  return { kg, reps: Math.max(x.lo, Math.min(x.hi, Math.min(...at.map((s) => s.reps)) + 1)), why: 'same', last }
}
/** الأقراص على كل جهة. null إذا الوزن ما يتركب. */
export function plates(id, kg) {
  const bar = id.startsWith('ez') ? 10 : 20
  if (!MOVES[id].need.includes('bar') || id.startsWith('landmine') || kg < bar) return null
  let side = (kg - bar) / 2
  const list = []
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (side >= p) { list.push(p); side -= p }
  return side ? null : { bar, list }
}
export const volume = (log) => Object.entries(log.items).reduce((sum, [id, sets]) => sum + (assisted(id) ? 0 : sets.reduce((s, x) => s + x.kg * (MOVES[id].timed ? 0 : x.reps), 0)), 0)
