import facts from './facts.json' with { type: 'json' }
import puzzles from './riddles.json' with { type: 'json' }
export const quiz: Record<number, string[]> = { ...facts, 36: [...facts['36'], ...puzzles] }
export const estimates: Record<number, string[]> = Object.fromEntries(
  Object.entries(facts).filter(([id]) => Number(id) >= 71 && Number(id) <= 80),
)
