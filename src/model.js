// All player state is keyed by Geometry Dash ID, never by placement.
export const difficulties = ['easy', 'medium', 'hard', 'insane', 'extreme']
export const skills = [
  'Cube',
  'Ship',
  'Ball',
  'UFO',
  'Wave',
  'Robot',
  'Spider',
  'Swing',
  'Memory',
  'Timings',
  'Dual',
  'Endurance',
  'Consistency',
]
export const categories = [
  'Entry Extreme',
  'Low Extreme',
  'Mid Extreme',
  'High Extreme',
  'Elite Extreme',
  'Top 150',
  'Top 75',
  'Top 25',
  'Top 10',
  'Top 1',
]
export const states = ['Not Started', 'Practicing', 'In Progress', 'Completed']
export const views = ['cards', 'list', 'path']
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
export const duration = (l) =>
  l.seconds
    ? Math.floor(l.seconds / 60) + ':' + String(l.seconds % 60).padStart(2, '0')
    : l.length === 'long'
      ? '1:00–1:59'
      : l.length.toUpperCase()
export const dateNow = () => {
  const d = new Date()
  return new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
export const percent = (n, total) => (total ? Math.round((n / total) * 1000) / 10 : 0)
export const fmtDate = (d, es) =>
  new Date(d + 'T12:00:00').toLocaleDateString(es ? 'es' : 'en', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
const normalize = (s) =>
  ({ Duals: 'Dual', Ufo: 'UFO', Memorization: 'Memory', 'Nerve Control': 'Consistency' })[s] || s
function evidence(l) {
  const sources = {},
    votes = Object.entries(l.tags).sort((a, b) => b[1] - a[1])
  function add(s, src) {
    const key = normalize(s.trim())
    if (!skills.includes(key)) return
    ;(sources[key] ??= []).push(src)
  }
  for (const [k, v] of votes.slice(0, 5)) if (v >= Math.max(1, votes[0][1] * 0.22)) add(k, 'GDDL · ' + v)
  for (const s of (l.focus || '').split(' & ')) add(s, 'GDDP')
  for (const s of (l.pack || '').split(', ')) add(s, 'GDDLP')
  for (const s of l.areTags) add(s, 'AREDL')
  if (l.seconds >= 120) add('Endurance', 'estimated')
  if (Object.keys(sources).length < 2) add('Consistency', 'estimated')
  if (Object.keys(sources).length < 2) add('Timings', 'estimated')
  return sources
}
// Calibrated to the sampled GDDL means. The high end needs rank resolution
// even when there are no votes or when all nearby levels default to T39.
const anchors = [
  [1, 40],
  [10, 39.2],
  [30, 38.6],
  [50, 37.7],
  [80, 36.7],
  [115, 35.4],
  [150, 34.7],
  [200, 33.6],
  [270, 32],
  [340, 31],
  [425, 29.5],
  [520, 28],
  [650, 26.4],
  [800, 24.9],
  [900, 23.95],
  [1100, 22.7],
  [1300, 21.8],
  [1500, 21],
  [1680, 20.25],
  [1900, 20],
]
function rankTier(rank) {
  for (let i = 1; i < anchors.length; i++) {
    const [a, b] = anchors[i - 1],
      [c, d] = anchors[i]
    if (rank <= c) return b + ((rank - a) / (c - a)) * (d - b)
  }
  return 20
}
function rating(l) {
  const ordered = Object.entries(l.tags).sort((a, b) => b[1] - a[1])
  const weight = (k) =>
    Math.max(l.tags[k] / (ordered[0]?.[1] || 1) || 0, l.areTags.includes(k) ? 0.7 : 0)
  const modes = skills.slice(0, 8).map(weight)
  const precision = Math.max(weight('Chokepoints'), weight('High CPS'), ...modes)
  const transitions = Math.max(weight('Flow'), weight('Fast-Paced'), weight('Duals'))
  const load =
    precision +
    weight('Timings') +
    weight('Nerve Control') +
    Math.min(1, (l.seconds ?? 60) / 180) +
    weight('Memory') +
    transitions +
    Math.min(1, modes.reduce((a, b) => a + b, 0) / 2)
  let base = 0.95 * l.value + 0.05 * l.tier
  if (l.are) {
    const ref = rankTier(l.are)
    const listed = l.rated && l.pc <= 150 ? rankTier(l.rated) : ref
    // Legacy positions do not describe the whole rated pool.
    base = 0.68 * ref + 0.08 * listed + 0.24 * base
  }
  return Math.min(100, 2.5 * base + 0.015 * load)
}
export function build(raw) {
  const levels = raw.map((l) => {
    const value = l.rating ?? l.fallback,
      tier = Math.min(39, Math.max(1, Math.round(value)))
    const sources = evidence(l)
    const cut = [1500, 1100, 650, 350, 150, 75, 25, 10, 1, 0]
    const stage = l.are ? categories[cut.findIndex((q) => l.are > q)] : null
    const item = { ...l, tier, value, sources, skills: Object.keys(sources), stage }
    return { ...item, raw: rating(item) }
  })
  levels.sort((a, b) =>
    a.are && b.are
      ? b.are - a.are
      : a.are
        ? 1
        : b.are
          ? -1
          : a.value - b.value || a.raw - b.raw || a.id - b.id,
  )
  // Pool adjacent violations when ranked extremes disagree with GDDL. A
  // 0.01 minimum display gap also resolves sub-hundredth ties.
  const blocks = []
  levels.forEach((l, i) => {
    blocks.push({ mean: l.raw - i * 0.01, n: 1 })
    while (blocks.length > 1 && blocks.at(-2).mean > blocks.at(-1).mean) {
      const a = blocks.pop(),
        b = blocks.pop()
      blocks.push({ mean: (a.mean * a.n + b.mean * b.n) / (a.n + b.n), n: a.n + b.n })
    }
  })
  const scores = blocks
    .flatMap((b) => Array(b.n).fill(b.mean))
    .map((v, i) => Math.round((v + i * 0.01) * 100))
  for (let i = scores.length - 1; i >= 0; i--)
    scores[i] = Math.min(scores[i], i === scores.length - 1 ? 10000 : scores[i + 1] - 1)
  return levels.map((l, i) => ({
    ...l,
    rank: i + 1,
    ur: scores[i] / 100,
    delta: i ? (scores[i] - scores[i - 1]) / 100 : 0,
  }))
}
export function routes(levels) {
  const first = levels.find((l) => l.are)
  const skill = (s) => levels.filter((l) => l.skills.includes(s))
  // One representative per tier, with enjoyment as a tie breaker.
  function pick(pool, score) {
    return [...new Set(pool.map((l) => l.tier))]
      .map((t) => pool.filter((l) => l.tier === t).sort((a, b) => score(b) - score(a))[0])
      .sort((a, b) => a.rank - b.rank)
  }
  const mix = (l) =>
    (l.enjoyment ?? 5) + Number(!!l.gddp) + Number(!!l.tags.Overall) + Number(l.skills.length >= 3)
  const mobile = levels.filter(
    (l) =>
      l.rank < first.rank &&
      l.seconds <= 135 &&
      !Object.keys(l.tags)
        .slice(0, 3)
        .some((t) => ['High CPS', 'Duals'].includes(t)),
  )
  return [
    skill('Wave'),
    skill('Ship'),
    skill('Timings'),
    skill('Memory'),
    [
      ...pick(
        levels.filter((l) => l.rank < first.rank),
        (l) => mix(l) + Number(l.skills.includes('Timings')),
      ),
      first,
    ],
    [...pick(mobile, mix), first],
    pick(levels, mix),
  ]
}
export function stats(levels, progress) {
  const completed = levels.filter((l) => progress[l.id]?.status === 3)
  const counts = difficulties.map((d) => completed.filter((l) => l.difficulty === d).length)
  const n = completed.length
  const earn = [
    n,
    ...counts.slice(1),
    completed.filter((l) => l.skills.includes('Wave')).length,
    completed.filter((l) => l.are && l.are <= 150).length,
    completed.filter((l) => l.are && l.are <= 10).length,
    n,
  ]
  const targets = [1, 1, 1, 1, 1, 10, 1, 1, levels.length]
  const badges = earn.map((v, i) => ({ value: v, target: targets[i], won: v >= targets[i] }))
  const xp =
    completed.reduce((a, l) => a + 50 + 10 * l.tier, 0) + badges.filter((b) => b.won).length * 100
  const level = 1 + Math.floor(xp / 500)
  const next = levels.find((l) => progress[l.id]?.status !== 3)
  const attempts = levels.reduce((s, l) => s + (progress[l.id]?.attempts || 0), 0)
  return { completed, n, counts, badges, xp, level, next, attempts }
}
export const empty = { status: 0, best: 0, attempts: 0, date: '', saved: false }
export const storageKey = 'tul.progress.v1'
export const defaults = {
  version: 1,
  lang: 'en',
  view: 'cards',
  strict: false,
  lite: false,
  progress: {},
  goals: [],
}
export function validate(data) {
  if (
    !data ||
    data.version !== 1 ||
    !data.progress ||
    typeof data.progress !== 'object' ||
    Array.isArray(data.progress) ||
    !Array.isArray(data.goals) ||
    data.goals.length > 500
  )
    throw Error('format')
  const progress = {}
  for (const [k, v] of Object.entries(data.progress)) {
    if (
      !/^[1-9]\d{0,10}$/.test(k) ||
      !v ||
      !Number.isInteger(v.status) ||
      !states[v.status] ||
      !Number.isInteger(v.best) ||
      v.best < 0 ||
      v.best > 100 ||
      !Number.isInteger(v.attempts) ||
      v.attempts < 0 ||
      v.attempts > 999999999 ||
      (v.status === 3) !== (v.best === 100) ||
      typeof v.saved !== 'boolean' ||
      typeof v.date !== 'string' ||
      (v.status === 3
        ? !/^\d{4}-\d\d-\d\d$/.test(v.date) ||
          new Date(v.date).toISOString().slice(0, 10) !== v.date ||
          v.date > dateNow()
        : !!v.date)
    )
      throw Error('record')
    const { status, best, attempts, date, saved } = v
    progress[k] = { status, best, attempts, date, saved }
  }
  const goals = data.goals.map((g) => {
    if (
      typeof g?.text !== 'string' ||
      !g.text.trim() ||
      g.text.length > 150 ||
      typeof g.done !== 'boolean'
    )
      throw Error('goal')
    return { text: g.text, done: g.done }
  })
  return {
    ...defaults,
    progress,
    goals,
    strict: data.strict === true,
    lite: data.lite === true,
    lang: data.lang === 'es' ? 'es' : 'en',
    view: views.includes(data.view) ? data.view : 'cards',
  }
}
