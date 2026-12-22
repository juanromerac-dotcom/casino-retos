import { it, expect } from 'vitest'
import { add, apply, create, initial, avatars, advance, targets, view } from '../src/model'
it('sigue en juego con 20 participantes, 4 equipos, 30 rondas, reloj agotado y anulación', () => {
  const s = create('online', 'p0', {
    ...initial,
    rounds: 30,
    teams: true,
    special: 3,
    filters: [3],
    cats: [0, 1, 2, 3, 7, 8],
  })
  for (let i = 0; i < 20; i++) add(s, { name: 'Persona ' + i, avatar: avatars[i], team: i % 4 })
  let now = Date.now()
  const host = (type: string) => apply(s, s.host, { type }, now)
  for (let r = 1; r <= 30; r++) {
    host('start')
    host('skipSpin')
    host('accept')
    for (const p of s.players)
      apply(s, p.id, { type: 'bet', target: targets(s, p.id)[0], amount: p.chips >= 10 ? 10 : 0 }, now)
    expect(s.phase).toBe('play')
    if (r % 7 === 0) host('cancel')
    else {
      now += 150000
      advance(s, now)
    }
    expect(s.records.length).toBe(r)
    for (const p of s.players) {
      expect(p.chips).toBeGreaterThanOrEqual(0)
      expect(p.chips).toBe(s.ledger.filter((m) => m.id === p.id).reduce((a, b) => a + b.amount, 0))
    }
    expect(view(s, 'tv', now).ledger).toEqual([])
  }
  expect(s.phase).toBe('final')
  expect(new Set(s.records.map((r) => r.id)).size).toBe(30)
})
