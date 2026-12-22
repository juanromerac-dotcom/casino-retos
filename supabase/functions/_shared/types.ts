import type { Config } from './catalog.ts'
export type Profile = { name: string; avatar: string; team: number }
export type Player = Profile & {
  id: string
  chips: number
  wild: number[]
  played: number
  wins: number
  bets: number
  hits: number
  lastRecovery: number
  online: boolean
}
export type Bet = { amount: number; target: string }
export type Move = { round: number; id: string; amount: number; reason: string }
export type Result = { score: number; label: string; ok: boolean }
export type Puzzle = {
  kind: string
  prompt: string
  buttons: string[]
  items: string[]
  cols: number
  duration: number
  answer: string
  secret: string[]
  note: string
  wait: number
  end: number
  start: number
  step: number
  count: number
  stage: number
  info: string
  points: number
  penalty: number
  seen: number[]
  limit: number
  done?: Result
}
export type Summary = {
  round: number
  id: number
  actors: string[]
  winners: string[]
  scores: Record<string, Result>
  bets: Record<string, Bet>
  balances: Record<string, number>
  changes: Record<string, number>
  order: string[]
  pot: number
  reason: string
  event: number
}
export type Phase = 'lobby' | 'spin' | 'intro' | 'bet' | 'play' | 'vote' | 'judge' | 'rank' | 'final'
export type History = {
  used: number[]
  frequency: Record<number, number>
  pairs: Record<string, number>
  previous: number[]
  recent: string[]
  events: number[]
}
export type State = {
  category: number
  specialties: Record<string, number>
  passed: Record<string, number>
  id: string
  mode: 'local' | 'online'
  host: string
  locked: boolean
  players: Player[]
  config: Config
  phase: Phase
  round: number
  history: History
  paused: number
  until: number
  started: number
  ledger: Move[]
  carry: number
  records: Summary[]
  challenge: number
  level: number
  actors: string[]
  groups: string[][]
  event: number
  prize: number
  turn: string
  deadline: number
  paid: boolean
  bets: Record<string, Bet>
  votes: Record<string, string>
  scores: Record<string, Result>
  puzzles: Record<string, Puzzle>
  active: Record<string, number>
  recovery: Record<string, Puzzle>
  count: number
  ready: string[]
  note: string
  board: string[]
  hands: Record<string, string>
  duel: number[]
  stage: number
  chosen: number
  serial: number
  baseline: Record<string, number>
  order: string[]
  eliminated: string[]
  candidates: string[]
  picker: string
  spy: Record<string, string>
  roundKey: string
  original: number
  totals: Record<string, number>
}
export type Action = {
  type: string
  as?: string
  target?: string
  value?: string
  amount?: number
  power?: number
  config?: Config
  profiles?: Profile[]
  profile?: Profile
  key?: string
}
export const emptyHistory = (): History => ({
  used: [],
  frequency: {},
  pairs: {},
  previous: [],
  recent: [],
  events: [],
})
