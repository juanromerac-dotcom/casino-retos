export * from '../supabase/functions/_shared/catalog.ts'
export * from '../supabase/functions/_shared/types.ts'
export * from '../supabase/functions/_shared/engine.ts'
export * from '../supabase/functions/_shared/economy.ts'
export * from '../supabase/functions/_shared/puzzle.ts'
export type Send = (a: import('../supabase/functions/_shared/types.ts').Action) => void
export const fmt = (n: number) => n.toLocaleString('es-ES', { useGrouping: 'always' })
