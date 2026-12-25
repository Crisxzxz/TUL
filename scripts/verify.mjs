import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  build,
  stats,
  routes,
  skills,
  categories,
  difficulties,
  validate,
  defaults,
  empty,
  dateNow,
} from '../src/model.js'
const data = JSON.parse(readFileSync(process.argv[2] || 'src/snapshot.json'))
const notes = JSON.parse(readFileSync('src/notes.json'))
const levels = build(data.levels)
assert.equal(new Set(levels.map((l) => l.id)).size, levels.length)
assert.equal(levels.length, 200)
assert.equal(new Set(levels.map((l) => l.tier)).size, 39)
assert.equal(new Set(levels.map((l) => l.video)).size, levels.length)
assert.deepEqual(
  difficulties.map((d) => levels.filter((l) => l.difficulty === d).length),
  [25, 25, 30, 35, 85],
)
assert.equal(new Set(levels.filter((l) => l.are).map((l) => l.are)).size, 85)
assert.equal(levels[0].id, 13519)
assert.equal(levels.at(-1).are, 1, 'Review the latest Top 1 manually')
for (const icon of [...difficulties, 'star', 'icon_200b', 'GJ_logo_001']) {
  const png = readFileSync('public/gd/' + icon + '.png')
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', icon)
}
const thumbnails = new Set()
for (const [i, l] of levels.entries()) {
  const prev = levels[i - 1]
  assert(
    l.author &&
      l.name &&
      l.title &&
      l.channel &&
      l.credit &&
      l.via &&
      l.length &&
      l.rarity &&
      l.value >= 1 &&
      l.value <= 39,
    l.name,
  )
  assert(Number.isSafeInteger(l.id) && l.id > 3)
  assert(l.seconds > 0 || l.length === 'long')
  assert(/^[\w-]{11}$/.test(l.video))
  assert(l.rating != null || l.fallback != null)
  assert(
    l.ur > 0 && l.ur <= 100 && (!prev || prev.ur < l.ur) && l.delta <= 2,
    'Review step at ' + l.name,
  )
  assert.equal(l.difficulty === 'extreme', !!l.are)
  if (l.are && prev.are) assert(prev.are > l.are)
  if (prev && !l.are) assert(prev.value <= l.value)
  if (l.pc) assert(l.pcId > 0 && l.rated > 0)
  assert(l.skills.length >= 2 && l.skills.every((s) => skills.includes(s)))
  assert(notes[l.id]?.length === 2 && notes[l.id].every((n) => n.length > 14), l.name)
  const b = readFileSync('public/cache/' + l.id + '.webp')
  assert(b.subarray(8, 12).toString() === 'WEBP' && b.length > 1000)
  thumbnails.add(b.length)
}
assert(categories.every((s) => levels.find((l) => l.stage === s)))
assert(skills.every((s) => levels.find((l) => l.skills.includes(s))))
assert(
  routes(levels).every((path) => path.length && path.every((l, i) => !i || path[i - 1].rank < l.rank)),
)
const progress = Object.fromEntries(
  levels.map((l) => [l.id, { ...empty, status: 3, best: 100, date: dateNow() }]),
)
assert(stats(levels, validate({ ...defaults, progress }).progress).badges.every((b) => b.won))
assert.throws(() => validate({ ...defaults, progress: { 1: { ...empty, best: 101 } } }))
console.log(
  JSON.stringify({
    levels: levels.length,
    tiers: 39,
    order: 'ok',
    extremes: 85,
    pc: levels.filter((l) => l.pc).length,
    highest: levels.at(-1).name,
    maxStep: Math.max(...levels.map((l) => l.delta)),
    videos: new Set(levels.map((l) => l.video)).size,
    routes: routes(levels).map((path) => path.length),
  }),
)
// A shuffled payload and two swapped ranks must not change the owner of a record.
const sample = levels[130]
const neighbor = levels[131]
const reordered = build(
  [...data.levels]
    .reverse()
    .map((l) =>
      l.id === sample.id
        ? { ...l, are: neighbor.are }
        : l.id === neighbor.id
          ? { ...l, are: sample.are }
          : l,
    ),
)
const migrated = stats(reordered, { [sample.id]: progress[sample.id] })
assert.equal(migrated.completed[0].id, sample.id)
assert.equal(migrated.completed[0].rank, neighbor.rank)
