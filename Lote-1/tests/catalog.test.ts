import { it, expect, describe } from 'vitest'
import { catalog, initial, game, avatars } from '../supabase/functions/_shared/catalog.ts'
import { create, apply, add, view, advance, isBoard } from '../supabase/functions/_shared/engine.ts'

import { type Puzzle, type State } from '../supabase/functions/_shared/types.ts'
function move(p: Puzzle, n: number): string {
  const k = p.kind
  switch (k) {
    case 'grid':
    case 'positions':
    case 'cups':
    case 'code':
      return p.answer
    case 'choice':
    case 'ink':
    case 'text':
    case 'figures':
    case 'silhouette':
    case 'missing':
    case 'reveal':
    case 'arrow':
    case 'estimate':
      return p.answer
    case 'react':
    case 'clock':
    case 'tap':
      return p.buttons[0]
    case 'even':
      return String(p.buttons.findIndex((x) => x !== '' && +x % 2 === 0))
    case 'target':
      return 'hit'
    case 'sequence':
      return p.secret[p.step]
    case 'lights':
    case 'diff':
      return p.secret[n]
    case 'pairs':
      return String(p.secret.map((x, i) => ({ x, i })).sort((a, b) => a.x.localeCompare(b.x))[n].i)
    case 'order':
      return String(p.buttons.indexOf(p.secret[p.count]))
    case 'calc':
      return n === 0 ? p.buttons[0] : 'Listo'
    case 'maze': {
      const b = p.buttons,
        queue = [[b.indexOf('🔵')]],
        seen = new Set<number>()
      while (queue.length) {
        const path = queue.shift()!,
          i = path.at(-1)!
        if (b[i] === '🏁') return String(path[1])
        if (seen.has(i)) continue
        seen.add(i)
        for (const j of [i + 1, i - 1, i + p.cols, i - p.cols])
          if (b[j] && b[j] !== '▪' && Math.abs((i % p.cols) - (j % p.cols)) < 2) queue.push([...path, j])
      }
      throw Error('Laberinto sin salida')
    }
    case 'boxes':
      return '0'
    case 'path':
    case 'dice':
    case 'twenty':
      return p.buttons[n ? 1 : 0]
    case 'traps':
      return n ? '15' : String(p.secret.findIndex((x) => +x))
    case 'share':
    case 'risk':
      return p.buttons[0]
    case 'bid':
      return '37'
    case 'cards':
      return String(n)
    default:
      throw Error(k)
  }
}
export function run(id: number, mode: State['mode'], level: number) {
  let t = 100000
  const s = create(mode, 'p0', { ...initial, special: 0, rounds: 1, level })
  for (let i = 0; i < 2; i++) add(s, { name: 'Jugador ' + i, avatar: avatars[i], team: i })
  const doIt = (type: string, author = 'p0', value = '', target = '', amount = 0) =>
    apply(s, mode === 'local' ? 'p0' : author, { type, value, as: author, target, amount }, t)
  doIt('start')
  s.original = s.challenge = id
  s.actors = s.candidates = ['p0', 'p1']
  s.groups = [['p0'], ['p1']]
  doIt('skipSpin')
  doIt('accept')
  for (const user of s.actors) {
    if (mode === 'local') doIt('open', user)
    doIt('bet', user, '', user, 25)
  }
  expect(s.phase).toBe('play')
  expect(view(s, 'tv', t).bets).toEqual({})
  expect(view(s, 'tv', t).puzzles).toEqual({})
  t = s.started + 20
  if (isBoard(s)) {
    const moves =
      id === 91
        ? ['Piedra', 'Tijera', 'Piedra', 'Tijera', 'Piedra', 'Tijera']
        : id === 92
          ? ['0', '3', '1', '4', '2']
          : ['0', '1', '0', '1', '0', '1', '0']
    for (const value of moves) doIt('move', s.turn, value)
  } else if (game(id).live) {
    expect(s.puzzles.live.prompt.length).toBeGreaterThan(1)
    doIt('validate')
    if (s.phase === 'vote') {
      for (const uid of s.actors) {
        if (mode === 'local') doIt('open', uid)
        expect(() => doIt('vote', uid, '', uid)).toThrow()
        doIt('vote', uid, '', uid === 'p0' ? 'p1' : 'p0')
      }
    } else doIt('award', 'p0', '', 'p0')
  } else {
    for (const uid of ['p0', 'p1']) {
      if (mode === 'local') doIt('open', uid)
      const q = s.puzzles[uid]
      let n = 0
      while (!q.done && n < 100) {
        t = q.start + (q.kind === 'clock' ? +q.answer : q.wait + 100 + n * 105)
        if ((q.kind === 'tap' && n === 50) || (q.kind === 'target' && n === 20)) {
          if (mode === 'online' && uid === 'p0') break
          t = q.end
          advance(s, t)
          break
        }
        doIt('move', uid, move(q, n++))
      }
      if (!q.done && mode === 'online' && uid === 'p0') continue
      expect(q.done).toBeTruthy()
      expect(Number.isFinite(q.done!.score)).toBe(true)
      if (
        [
          'order',
          'grid',
          'even',
          'diff',
          'pairs',
          'maze',
          'lights',
          'choice',
          'ink',
          'estimate',
          'arrow',
          'react',
          'sequence',
          'positions',
          'figures',
          'silhouette',
          'reveal',
          'missing',
          'text',
          'clock',
          'tap',
          'target',
          'cups',
          'code',
        ].includes(q.kind)
      )
        expect(q.done!.ok, q.kind + ' ' + q.done!.label).toBe(true)
    }
  }
  expect(s.phase).toBe('final')
  expect(s.records).toHaveLength(1)
  expect(s.players.reduce((sum, p) => sum + p.chips, 0)).toBe(2050)
  return s
}
for (const mode of ['local', 'online'] as const)
  describe(mode, () => {
    for (const g of catalog)
      it(g.id + ' · ' + g.name, () => {
        for (const level of [0, 1, 2]) run(g.id, mode, level)
      })
  })
