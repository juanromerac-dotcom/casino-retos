import { nonce, compatible, game, check, mix, pick, rand } from './catalog.ts'
import { rank, balances, move } from './economy.ts'
import type { State } from './types.ts'
export function roundRobin(s: State, number: number) {
  const selected: string[] = []
  while (selected.length < number) {
    const others = mix(s.players.filter((p) => !selected.includes(p.id)))
    const weight = (id: string) =>
      selected.reduce((sum, o) => sum + (s.history.pairs[[id, o].sort().join(':')] || 0), 0)
    others.sort((a, b) => a.played - b.played || weight(a.id) - weight(b.id))
    selected.push(others[0].id)
  }
  return selected
}
export function draw(s: State, category = -1, exclude = 0) {
  const h = s.history
  let pool = compatible(s.config).filter((g) => category < 0 || g.cat === category)
  check(pool.length, 'No quedan opciones con estos filtros')
  if (pool.length > 1) pool = pool.filter((x) => x.id !== exclude)
  const fresh = pool.filter((g) => !h.used.includes(g.id))
  if (fresh.length) pool = fresh
  else h.used = h.used.filter((id) => !pool.some((g) => g.id === id))
  const last = game(h.previous.at(-1)!)
  if (last && pool.some((x) => x.cat !== last.cat)) pool = pool.filter((x) => x.cat !== last.cat)
  const family = (id: number) =>
    game(id).live ? 'presencial' : [0, 1, 8, 9, 11].includes(game(id).cat) ? 'destreza' : 'mental'
  const score = (id: number) =>
    (h.frequency[id] || 0) * 4 + Number(last && family(last.id) === family(id))
  const g = mix(pool).sort((a, b) => score(a.id) - score(b.id))[0]
  h.used.push(g.id)
  h.frequency[g.id] = (h.frequency[g.id] || 0) + 1
  h.previous = [...h.previous.slice(-29), g.id]
  return g.id
}
export function choose(s: State, category = -1, replace = false) {
  const h = s.history,
    n = s.players.length,
    c = s.config
  const id = draw(s, category, replace ? s.challenge : 0),
    g = game(id)
  s.specialties = {}
  s.passed = {}
  s.category = g.cat
  s.challenge = s.original = id
  s.level = c.level === 3 ? rand(3) : c.level
  s.stage = 0
  s.totals = {}
  s.eliminated = []
  s.candidates = []
  s.picker = ''
  s.roundKey = nonce()
  const sorted = rank(s).map((p) => p.id)
  const last = s.records.at(-1)
  const possible = [
    1,
    4,
    7,
    11,
    14,
    ...(s.carry ? [0] : []),
    ...(c.wild ? [5] : []),
    ...(n > 2 ? [3, 10] : []),
    ...(last &&
    last.id !== id &&
    last.actors.length === 2 &&
    last.actors.every((i) => sorted.includes(i))
      ? [17]
      : []),
  ]
  if (
    !g.duel &&
    !g.live &&
    id < 91 &&
    !c.teams &&
    new Set(
      compatible(c)
        .filter((x) => !x.live && x.id < 91)
        .map((x) => x.cat),
    ).size > 1
  )
    possible.push(15)
  if (!g.duel && !c.teams)
    possible.push(2, 12, ...(n >= 4 ? [8] : []), ...(!g.live && id < 91 ? [6, 9, 13, 16] : []))
  const avail = possible.filter((i) => !h.events.slice(-5).includes(i))
  const e = (s.event =
    !replace && c.special && s.round % c.special === 0 ? pick(avail.length ? avail : possible) : -1)
  if (e >= 0) h.events = [...h.events.slice(-20), e]
  s.prize = e === 1 ? 100 : e === 11 ? 550 : e === 14 ? pick([75, 125, 175, 250]) : e === 10 ? 150 : 50
  if (e === 4) for (const p of s.players) move(s, p, 25 * (1 + rand(8)), 'Regalo de la banca')
  if (e === 5) for (const p of s.players) p.wild.push(rand(15))
  const count = g.duel
    ? 2
    : g.vote
      ? n
      : [13, 16].includes(e)
        ? Math.min(n, 3)
        : Math.min(n, pick([2, 2, 2, 3, n, ...(!g.live && id < 91 ? [1] : [])]))
  let actors = roundRobin(s, count)
  if ([2, 6, 8, 9, 12, 15].includes(e)) actors = mix(sorted)
  if (e === 2) actors = [sorted[0], ...actors.filter((i) => i !== sorted[0])]
  if (e === 3) {
    s.picker = sorted.at(-1)!
    actors = [s.picker, sorted[0]]
  }
  if (e === 10) actors = sorted.slice(-2)
  if (e === 17) actors = [...last!.actors]
  let groups = actors.map((id) => [id])
  if (e === 2) groups = [[actors[0]], actors.slice(1)]
  if (e === 8) {
    groups = []
    while (actors.length) groups.push(actors.splice(0, actors.length === 3 ? 3 : 2))
  }
  if (c.teams && !g.duel && ![3, 10, 17].includes(e)) {
    groups = [...new Set(s.players.map((p) => p.team))].map((t) =>
      s.players.filter((p) => p.team === t).map((p) => p.id),
    )
  }
  s.groups = groups
  s.actors = groups.flat()
  s.candidates = [...s.actors]
  s.phase = 'spin'
  s.until = 0
}
export function begin(s: State, now: number) {
  check(
    ['lobby', 'rank'].includes(s.phase) && s.players.length >= 2,
    'Se necesitan al menos dos personas',
  )
  if (s.config.teams) check(new Set(s.players.map((p) => p.team)).size >= 2, 'Crea al menos dos equipos')
  s.round++
  s.baseline = balances(s)
  s.order = rank(s).map((p) => p.id)
  s.bets = {}
  s.votes = {}
  s.scores = {}
  s.active = {}
  s.puzzles = {}
  s.recovery = {}
  s.count = 0
  s.paid = false
  s.turn = ''
  s.ready = []
  s.hands = {}
  s.board = []
  s.duel = [0, 0]
  s.note = ''
  s.spy = {}
  choose(s, s.chosen)
  s.chosen = -1
  s.until = now + 3400
}
export function rememberPairs(s: State) {
  for (const [i, a] of s.actors.entries())
    for (const b of s.actors.slice(i + 1)) {
      const k = [a, b].sort().join(':')
      s.history.pairs[k] = (s.history.pairs[k] || 0) + 1
    }
}
