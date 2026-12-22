import { it, expect } from 'vitest'
import { apply, create, advance, add, view } from '../supabase/functions/_shared/engine.ts'
import { initial, avatars, events, powers } from '../supabase/functions/_shared/catalog.ts'
import { settle, move } from '../supabase/functions/_shared/economy.ts'

function room() {
  const s = create('online', 'p0', { ...initial, special: 0, rounds: 2 })
  for (let i = 0; i < 4; i++) add(s, { name: 'Amigo ' + i, avatar: avatars[i], team: i % 2 })
  apply(s, s.host, { type: 'start' })
  s.actors = s.candidates = ['p0', 'p1', 'p2', 'p3']
  s.groups = s.actors.map((x) => [x])
  s.original = s.challenge = 21
  s.level = 0
  apply(s, s.host, { type: 'skipSpin' })
  return s
}
for (const [e, name] of events.entries())
  it('resuelve el evento ' + name, () => {
    const s = room()
    s.event = e
    if (e === 3) {
      s.picker = 'p3'
      apply(s, 'p3', { type: 'rival', target: 'p1' })
    }
    if (e === 7) expect(view(s, 'p0', Date.now()).challenge).toBe(0)
    if (e === 15) apply(s, 'p0', { type: 'specialty', amount: 3 })
    apply(s, s.host, { type: 'accept' })
    apply(s, s.host, { type: 'close' })
    if (e === 15) expect(s.specialties.p0).toBeGreaterThan(30)
    let rounds = 0
    while (s.phase === 'play' && rounds++ < 6) advance(s, s.started + 80000)
    expect(s.phase).toBe('rank')
    expect(s.records).toHaveLength(1)
  })
for (const [k, name] of powers.entries())
  it('activa una sola vez ' + name, () => {
    const s = room(),
      p = s.players[0]
    p.wild = [k]
    if ([4, 7, 10].includes(k)) {
      if (k === 10) {
        s.actors = s.candidates = ['p0', 'p1']
        s.groups = [['p0'], ['p1']]
      }
    } else {
      apply(s, s.host, { type: 'accept' })
      apply(s, 'p1', { type: 'bet', amount: 20, target: 'p1' })
      if ([6, 8, 9, 11, 12].includes(k)) {
        if (k === 6) s.challenge = 112
        apply(s, s.host, { type: 'close' })
      }
    }
    const a = { type: 'wild', power: k, target: 'p2', amount: 2 }
    const now = s.phase === 'play' ? s.started + 100 : Date.now()
    apply(s, 'p0', a, now)
    expect(s.active.p0).toBe(k)
    expect(() => apply(s, 'p0', a, now)).toThrow()
  })
it('recupera 200 y no puede repetir inmediatamente', () => {
  const s = room()
  apply(s, s.host, { type: 'accept' })
  apply(s, s.host, { type: 'close' })
  settle(s, ['p1'])
  move(s, s.players[0], -1000, 'Gasto')
  apply(s, s.host, { type: 'recover' })
  const q = s.recovery.p0
  apply(s, s.host, { type: 'recover', value: '¡Pulsa!' }, q.start + q.wait + 100)
  expect(s.players[0].chips).toBe(200)
  move(s, s.players[0], -200, 'Gasto')
  expect(() => apply(s, s.host, { type: 'recover' })).toThrow()
})
