import { it, expect } from 'vitest'
import { create, apply, add, view, advance } from '../supabase/functions/_shared/engine.ts'
import { settle, distribute, bet, move } from '../supabase/functions/_shared/economy.ts'
import { initial, avatars } from '../supabase/functions/_shared/catalog.ts'
import { draw } from '../supabase/functions/_shared/draw.ts'
function room(n = 4) {
  const s = create('online', 'p0', { ...initial, special: 0 })
  for (let i = 0; i < n; i++) add(s, { name: 'Amigo ' + i, avatar: avatars[i], team: i % 2 })
  apply(s, s.host, { type: 'start' })
  s.actors = s.candidates = ['p0', 'p1']
  s.groups = [['p0'], ['p1']]
  s.challenge = s.original = 3
  apply(s, s.host, { type: 'skipSpin' })
  apply(s, s.host, { type: 'accept' })
  return s
}
it('reparte hasta la última ficha y resuelve restos', () => {
  expect(
    distribute(
      {
        a: { amount: 100, target: 'x' },
        b: { amount: 200, target: 'x' },
        c: { amount: 300, target: 'y' },
      },
      'x',
      600,
    ),
  ).toEqual({ a: 200, b: 400 })
  expect(distribute({ a: { amount: 2, target: 'x' }, b: { amount: 1, target: 'x' } }, 'x', 5)).toEqual({
    a: 3,
    b: 2,
  })
})
it('rechaza apuestas de rivales, duplicadas y saldos negativos', () => {
  const s = room(),
    p = s.players[0]
  for (const v of [-10, 2, 1001, NaN, 10.5]) expect(() => bet(s, p, v, p.id)).toThrow()
  expect(() => bet(s, p, 10, 'p1')).toThrow()
  bet(s, p, 70, p.id)
  expect(() => bet(s, p, 70, p.id)).toThrow()
  expect(() => move(s, p, -1500, 'Prueba')).toThrow()
})
it('oculta apuestas y manos al anfitrión y a la TV', () => {
  const s = room()
  apply(s, 'p1', { type: 'bet', target: 'p1', amount: 250 })
  for (const uid of ['p0', 'tv']) {
    const x = view(s, uid, Date.now())
    expect(x.bets).toEqual({})
    expect(x.players[1].chips).toBe(1000)
    expect(x.players[1].wild).toEqual([])
    expect(x.count).toBe(1)
  }
})
it('anula y devuelve una sola vez', () => {
  const s = room()
  bet(s, s.players[0], 250, 'p0')
  apply(s, s.host, { type: 'close' })
  expect(s.players[0].chips).toBe(750)
  apply(s, s.host, { type: 'cancel' })
  expect(s.players[0].chips).toBe(1000)
  expect(() => settle(s, ['p0'])).toThrow()
})
it('arrastra el bote y abona solo una vez el premio de la banca', () => {
  const s = room()
  bet(s, s.players[0], 1000, 'p0')
  apply(s, s.host, { type: 'close' })
  settle(s, ['p1'])
  expect(s.carry).toBe(1000)
  expect(s.players[1].chips).toBe(1050)
  expect(() => settle(s, ['p1'])).toThrow()
})
it('agota todas las pruebas antes de repetir', () => {
  const s = room()
  s.history.used = []
  const ids = Array.from({ length: 120 }, () => draw(s))
  expect(new Set(ids).size).toBe(120)
})
it('sincroniza el reloj al pausar y autocierra la apuesta', () => {
  const s = room()
  const t = s.until
  apply(s, s.host, { type: 'pause' }, t - 1)
  advance(s, t + 3500)
  expect(s.phase).toBe('bet')
  apply(s, s.host, { type: 'pause' }, t + 4000)
  advance(s, t + 4002)
  expect(s.phase).toBe('play')
  expect(s.puzzles.p0.start).toBe(s.puzzles.p1.start)
})
