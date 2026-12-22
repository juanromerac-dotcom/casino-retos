import { check } from './catalog.ts'
import type { State, Player, Bet, Summary } from './types.ts'
export const byId = (s: State, id: string) => s.players.find((p) => p.id === id)!
export const rank = (s: State) =>
  s.players.slice().sort((a, b) => b.chips - a.chips || b.wins - a.wins || b.hits - a.hits)
export const balances = (s: State) => Object.fromEntries(s.players.map((p) => [p.id, p.chips]))
export const targets = (s: State, id: string) => {
  const own = s.groups.find((g) => g.includes(id))
  return own ? [own[0]] : s.groups.length === 1 ? [s.groups[0][0], 'fail'] : s.groups.map((g) => g[0])
}
export const total = (bets: Record<string, Bet>) => Object.values(bets).reduce((a, b) => a + b.amount, 0)
export function move(s: State, p: Player, amount: number, reason: string) {
  check(
    Number.isSafeInteger(amount) && p.chips + amount >= 0 && Number.isSafeInteger(p.chips + amount),
    'Saldo insuficiente',
  )
  if (!amount) return
  p.chips += amount
  s.ledger.push({ id: p.id, round: s.round, amount, reason })
}
export function bet(s: State, p: Player, amount: number, target: string) {
  check(s.phase === 'bet' && !s.bets[p.id] && !s.paid, 'Apuesta ya cerrada')
  check(
    Number.isSafeInteger(amount) &&
      amount >= 0 &&
      amount <= p.chips &&
      (!amount ||
        (amount >= s.config.min &&
          (!s.config.max || amount <= s.config.max) &&
          targets(s, p.id).includes(target))),
    'Apuesta no válida',
  )
  s.bets[p.id] = { amount, target: amount ? target : '' }
  // Se carga al cerrar la ronda de apuestas para que el saldo no delate la decisión.
}
export function debit(s: State) {
  check(!s.paid && s.phase === 'bet')
  for (const p of s.players) move(s, p, -(s.bets[p.id]?.amount || 0), 'Apuesta')
  s.paid = true
}
export function distribute(bets: Record<string, Bet>, target: string, pot: number) {
  const hits = Object.entries(bets).filter(([, b]) => b.amount && b.target === target)
  const den = total(Object.fromEntries(hits))
  if (!den) return {}
  const shares = hits
    .map(([id, b]) => {
      const n = BigInt(b.amount) * BigInt(pot)
      return { id, q: Number(n / BigInt(den)), r: Number(n % BigInt(den)) }
    })
    .sort((a, b) => b.r - a.r || a.id.localeCompare(b.id))
  const left = pot - shares.reduce((a, x) => a + x.q, 0)
  return Object.fromEntries(shares.map((x, i) => [x.id, x.q + Number(i < left)])) as Record<
    string,
    number
  >
}
export function settle(s: State, winners: string[], reason = '', voided = false) {
  check(s.round > s.records.length && s.phase !== 'final' && s.phase !== 'lobby', 'Ronda ya resuelta')
  check(voided || s.paid)
  const pot = s.carry + total(s.bets),
    target = winners[0] || 'fail'
  const shares = distribute(s.bets, target, pot)
  for (const p of s.players) {
    const id = p.id,
      b = s.bets[id],
      power = s.active[id]
    if (voided) {
      if (s.paid && b) move(s, p, b.amount, 'Devolución')
      continue
    }
    if (s.actors.includes(id)) p.played++
    if (b?.amount) {
      p.bets++
      if (b.target === target) {
        p.hits++
        move(s, p, shares[id], 'Cobro')
        if (power === 1) move(s, p, shares[id] - b.amount, 'Multiplicador')
      } else if (power === 0) move(s, p, b.amount, 'Seguro')
    }
    if (winners.includes(id)) {
      p.wins++
      move(s, p, s.prize * (power === 13 ? 2 : 1), 'Premio de la banca')
    }
  }
  if (!voided) s.carry = Object.keys(shares).length ? 0 : pot
  const values = balances(s)
  const rec: Summary = {
    round: s.round,
    id: s.original,
    actors: s.actors,
    winners,
    scores: s.scores,
    bets: voided ? {} : s.bets,
    balances: values,
    changes: Object.fromEntries(s.players.map((p) => [p.id, p.chips - (s.baseline[p.id] ?? p.chips)])),
    order: s.order,
    pot,
    reason: eventReason(s, reason, voided),
    event: s.event,
  }
  s.records.push(rec)
  s.phase = s.config.rounds && s.round >= s.config.rounds ? 'final' : 'rank'
  s.until = s.deadline = s.started = s.paused = 0
  s.puzzles = {}
  s.turn = ''
  s.votes = {}
  s.hands = {}
  s.paid = false
}
function eventReason(s: State, reason: string, voided: boolean) {
  return voided
    ? 'Ronda anulada · Apuestas devueltas'
    : reason + (s.carry ? (reason ? ' · ' : '') + 'El bote pasa a la siguiente ronda' : '')
}
