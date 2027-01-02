// سجل التمارين: الأيام السابقة، التقدم، والنسخة الاحتياطية.
const $ = (id) => document.getElementById(id)
export const num = (s) => parseFloat(String(s ?? '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/, '.')) || 0
export const isoDate = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
const asDate = (iso) => new Date(...iso.split('-').map((n, i) => i === 1 ? n - 1 : +n))

/** كل المجاميع المخلّصة، مجمّعة على اليوم اللي انعملت فيه: تاريخ ← تمرين ← مجاميع */
export function sessions(logs) {
  const all = new Map()
  for (const [key, moves] of Object.entries(logs)) for (const [id, sets] of Object.entries(moves)) for (const s of sets) {
    if (!s?.done) continue
    const date = s.at ?? key
    if (!all.has(date)) all.set(date, new Map())
    const day = all.get(date)
    if (!day.has(id)) day.set(id, [])
    day.get(id).push(s)
  }
  return new Map([...all].sort(([a], [b]) => a < b ? 1 : -1))
}

export function makeHistory({ db, save, replace, t, lang, el, button, pic, moveName, groupName, isTimed, redraw }) {
  let month = null // أول يوم في الشهر المعروض
  let chosen = ''
  let sure = ''
  const format = (options) => new Intl.DateTimeFormat(lang() === 'ar' ? 'ar-QA-u-nu-latn-ca-gregory' : 'en-GB', options)
  const short = (iso) => format({ day: 'numeric', month: 'short' }).format(asDate(iso))
  // نعزل اتجاه النص عشان الرسم اتجاهه من اليسار
  const label = (iso) => `\u2068${short(iso)}\u2069`
  const long = (iso) => format({ weekday: 'long', day: 'numeric', month: 'long' }).format(asDate(iso))
  const number = (n) => n.toLocaleString('en', { maximumFractionDigits: 1 })
  const setText = (s, id) => num(s.kg) ? t('{0} كيلو × {1}', s.kg, s.reps || '؟') : s.reps ? t(isTimed(id) ? '{0} ثانية' : '{0} عدات', s.reps) : '✓'
  const comma = () => lang() === 'ar' ? '، ' : ', '

  function draw() {
    const all = sessions(db.logs)
    $('nohistory').hidden = all.size > 0
    $('hashistory').hidden = !all.size
    if (all.size) {
      if (!month) {
        const now = new Date()
        month = new Date(now.getFullYear(), now.getMonth(), 1)
        // إذا هالشهر فاضي نفتح على آخر شهر فيه تمرين
        const last = asDate([...all.keys()][0])
        if (last < month) month = new Date(last.getFullYear(), last.getMonth(), 1)
      }
      drawMonth(all)
      drawProgress(all)
    }
    // التنزيل ما يشتغل إذا الصفحة داخل إطار
    $('backup').hidden = self !== top
  }

  function drawMonth(all) {
    const prefix = isoDate(month).slice(0, 8)
    const here = [...all].filter(([d]) => d.startsWith(prefix))
    $('month').textContent = format({ month: 'long', year: 'numeric' }).format(month)
    const now = new Date()
    $('after').disabled = month >= new Date(now.getFullYear(), now.getMonth(), 1) && ![...all.keys()].some((d) => d.slice(0, 8) > prefix)
    $('before').disabled = ![...all.keys()].some((d) => d.slice(0, 8) < prefix)
    let sets = 0, kilos = 0
    for (const [, moves] of here) for (const list of moves.values()) for (const s of list) { sets++; kilos += num(s.kg) * num(s.reps) }
    $('totals').replaceChildren(...[[here.length, 'أيام تمرنت'], [sets, 'مجاميع'], [Math.round(kilos), 'كيلو رفعتها']].map(([n, name]) => el('div', {}, el('b', { textContent: number(n) }), t(name))))
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const trained = new Set(here.map(([d]) => d))
    const name = (i) => format({ weekday: 'narrow' }).format(new Date(2026, 1, 1 + i)) // 1 فبراير 2026 يوم أحد
    $('calendar').replaceChildren(
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => el('span', { className: 'wd', textContent: name(i) })),
      ...Array.from({ length: days }, (_, i) => {
        const iso = prefix + String(i + 1).padStart(2, '0')
        const cell = trained.has(iso)
          ? button(i + 1, () => { const card = $(`s-${iso}`); card.scrollIntoView({ block: 'center' }); card.focus({ preventScroll: true }) }, { ariaLabel: long(iso) })
          : el('span', { textContent: i + 1 })
        if (iso === isoDate(now)) cell.classList.add('now')
        if (!i) cell.style.gridColumnStart = month.getDay() + 1
        return cell
      }))
    $('past').replaceChildren(...here.map(([date, moves]) => {
      const groups = [...new Set([...moves.keys()].map(groupName))]
      return el('article', { id: `s-${date}`, tabIndex: -1 },
        el('div', { className: 'when' }, el('div', {}, el('b', { textContent: long(date) }), el('small', { textContent: groups.join(comma()) })),
          button(t(sure === date ? 'متأكد؟ امسح' : 'امسح'), () => {
            if (sure !== date) { sure = date; draw(); return }
            sure = ''
            remove(date)
          }, { ariaLabel: `${t(sure === date ? 'متأكد؟ امسح' : 'امسح')}: ${long(date)}` })),
        ...[...moves].map(([id, list]) => el('div', { className: 'did' }, pic(id), el('div', {}, el('b', { textContent: moveName(id) }), el('span', { textContent: list.map((s) => setText(s, id)).join(comma()) })))))
    }))
    if (!here.length) $('past').append(el('p', { textContent: t('ما تمرنت هالشهر.') }))
  }
  function remove(date) {
    for (const [key, moves] of Object.entries(db.logs)) {
      for (const [id, sets] of Object.entries(moves)) {
        for (const s of sets) if (s.done && (s.at ?? key) === date) Object.assign(s, { kg: '', reps: '', done: false, at: undefined })
        if (!sets.some((s) => s.done || s.kg || s.reps)) delete moves[id]
      }
      if (!Object.keys(moves).length) delete db.logs[key]
    }
    save()
    redraw()
  }

  /** أحسن مجموعة في كل يوم للتمرين المختار. بدون وزن نحسب العدات. */
  function drawProgress(all) {
    const ids = [...new Set([...all.values()].flatMap((m) => [...m.keys()]))]
    // أول ما يفتح نعرض أكثر تمرين تسجل
    const often = (id) => [...all.values()].filter((m) => m.has(id)).length
    if (!ids.includes(chosen)) chosen = ids.reduce((a, b) => often(b) > often(a) ? b : a)
    $('which').replaceChildren(...ids.map((id) => el('option', { value: id, textContent: moveName(id), selected: id === chosen })))
    const mine = [...all].filter(([, m]) => m.has(chosen)).map(([date, m]) => [date, m.get(chosen)]).reverse()
    const weighted = mine.some(([, sets]) => sets.some((s) => num(s.kg)))
    const value = (s) => num(weighted ? s.kg : s.reps)
    const points = mine.map(([date, sets]) => {
      const best = sets.reduce((a, b) => value(b) > value(a) || value(b) === value(a) && num(b.reps) > num(a.reps) ? b : a)
      return { date, best, v: value(best) }
    }).filter((p) => p.v)
    const n = mine.length
    const times = n === 1 ? t('مرة وحدة') : n === 2 ? t('مرتين') : `${n} ${t(n <= 10 ? 'مرات' : 'مرة')}`
    $('top').textContent = points.length ? t(weighted ? 'أعلى وزن: {0} كيلو. سجلته {1}.' : isTimed(chosen) ? 'أطول وقت: {0} ثانية. سجلته {1}.' : 'أعلى عدات: {0}. سجلته {1}.', number(Math.max(...points.map((p) => p.v))), times) : ''
    $('chart').hidden = points.length < 2
    $('readout').textContent = points.length === 1 ? t('سجله مرة ثانية وبيطلع لك خط تقدمك.') : ''
    if (points.length > 1) drawChart(points)
  }
  function drawChart(points) {
    const svg = $('chart')
    const W = svg.clientWidth || 320, H = 190, left = 40, right = 14, top = 14, bottom = 28
    const values = points.map((p) => p.v)
    let low = Math.min(...values), high = Math.max(...values)
    const raw = Math.max(high - low, high * 0.1, 1) / 3
    const unit = 10 ** Math.floor(Math.log10(raw))
    const tick = [1, 2, 2.5, 5, 10].map((k) => k * unit).find((k) => k >= raw)
    low = Math.floor(low / tick) * tick
    high = Math.ceil(high / tick) * tick
    if (high === low) high += tick
    const from = +asDate(points[0].date), span = +asDate(points.at(-1).date) - from
    const x = (p) => left + (W - left - right) * (+asDate(p.date) - from) / span
    const y = (v) => top + (H - top - bottom) * (1 - (v - low) / (high - low))
    const make = (tag, props, text) => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', tag)
      for (const k in props) e.setAttribute(k, props[k])
      if (text != null) e.textContent = text
      return e
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
    const grid = []
    for (let v = low; v <= high + tick / 2; v += tick) grid.push(make('line', { x1: left, x2: W - right, y1: y(v), y2: y(v), class: 'grid' }), make('text', { x: left - 8, y: y(v) + 4, 'text-anchor': 'end' }, number(v)))
    const cross = make('line', { y1: top, y2: H - bottom, class: 'cross' })
    const dot = make('circle', { r: 7, class: 'dot' })
    svg.replaceChildren(...grid,
      make('text', { x: left, y: H - 6, 'text-anchor': 'start' }, label(points[0].date)),
      make('text', { x: W - right, y: H - 6, 'text-anchor': 'end' }, label(points.at(-1).date)),
      cross,
      make('polyline', { points: points.map((p) => `${x(p)},${y(p.v)}`).join(' '), class: 'line' }),
      ...points.length <= 20 ? points.map((p) => make('circle', { cx: x(p), cy: y(p.v), r: 4, class: 'dot' })) : [], dot)
    let at = points.length - 1
    const mark = (i) => {
      at = Math.max(0, Math.min(points.length - 1, i))
      const p = points[at]
      cross.setAttribute('x1', x(p)); cross.setAttribute('x2', x(p))
      dot.setAttribute('cx', x(p)); dot.setAttribute('cy', y(p.v))
      $('readout').textContent = `${long(p.date)}: ${setText(p.best, chosen)}`
    }
    mark(at)
    const near = (e) => {
      const px = (e.clientX - svg.getBoundingClientRect().left) * W / svg.clientWidth
      mark(points.reduce((best, p, i) => Math.abs(x(p) - px) < Math.abs(x(points[best]) - px) ? i : best, 0))
    }
    svg.onpointermove = svg.onpointerdown = near
    svg.onkeydown = (e) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
      if (by) { e.preventDefault(); mark(at + by) }
    }
  }

  const go = (by) => { month = new Date(month.getFullYear(), month.getMonth() + by, 1); sure = ''; draw() }
  $('before').onclick = () => go(-1)
  $('after').onclick = () => go(1)
  $('which').onchange = () => { chosen = $('which').value; draw() }
  let width = 0
  const ro = new ResizeObserver(() => {
    const w = $('chart').clientWidth
    if (w && w !== width) { width = w; if (!$('view-history').hidden) draw() }
  })
  ro.observe($('progress'))

  /* ---------- النسخة الاحتياطية ---------- */
  const copy = () => JSON.stringify({ app: 'tamreeni', plan: db.plan, sex: db.sex, lang: db.lang, weeks: db.weeks, logs: db.logs })
  const say = (text) => { $('said').textContent = text }
  $('backup').onclick = async () => {
    const file = new File([copy()], `tamreeni-${isoDate(new Date())}.json`, { type: 'application/json' })
    try {
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] })
      else {
        const url = URL.createObjectURL(file)
        el('a', { href: url, download: file.name }).click()
        setTimeout(() => URL.revokeObjectURL(url), 10000)
      }
      say(t('انحفظت النسخة.'))
    } catch (error) {
      if (error.name !== 'AbortError') say(t('ما قدرنا ننسخ. جرّب مرة ثانية.'))
    }
  }
  $('copy').onclick = () => navigator.clipboard.writeText(copy()).then(() => say(t('انتسخت. الصقها في الملاحظات أو أرسلها لنفسك.')), () => say(t('ما قدرنا ننسخ. جرّب مرة ثانية.')))
  const restore = (text) => {
    let data = null
    try { data = JSON.parse(text) } catch { /* نص غلط */ }
    if (data?.app !== 'tamreeni' || typeof data.logs !== 'object' || !data.logs) return say(t('هذي مب نسخة صحيحة، وما تغيّر شي.'))
    const days = replace(data)
    month = null
    redraw()
    say(t('رجعت النسخة. فيها {0} يوم تمرين.', days))
  }
  $('file').onchange = async () => {
    const [file] = $('file').files
    if (file) restore(await file.text())
    $('file').value = ''
  }
  $('paste').onclick = () => { restore($('pasted').value.trim()); $('pasted').value = '' }

  return { draw, open: () => { month = null; sure = '' } }
}
