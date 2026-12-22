import type { State } from '../model'
import type { Session } from '../ui/Network'
import type { SupabaseClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL,
  anon = import.meta.env.VITE_SUPABASE_ANON_KEY
let client: SupabaseClient | undefined
async function init() {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js')
    client = createClient(url, anon)
  }
  let {
    data: { session },
  } = await client.auth.getSession()
  if (!session) {
    const login = await client.auth.signInAnonymously()
    if (login.error) throw Error('Activa el acceso anónimo en Supabase.')
    session = login.data.session
  }
  return session!.access_token
}
export function listen(code: string, callback: () => void) {
  if (!client) return () => {}
  const sub = client
    .channel('mesa-' + code)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'avisos', filter: 'codigo=eq.' + code },
      callback,
    )
    .subscribe()
  return () => {
    void client?.removeChannel(sub)
  }
}
export async function request(
  payload: Record<string, unknown>,
): Promise<{ state: State; session?: Session; now: number; version: number }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (url && anon) {
    headers.apikey = anon
    headers.Authorization = 'Bearer ' + (await init())
  }
  let res
  try {
    res = await fetch(url && anon ? url + '/functions/v1/sala' : './api', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(10000) : undefined,
    })
  } catch {
    throw Error('No se puede conectar a la sala. Comprueba la red.')
  }
  const data = await res
    .json()
    .catch(() => ({ error: 'Este alojamiento necesita el servidor de salas. Consulta SUPABASE.md.' }))
  if (data.error || !data.state) throw Error(data.error || 'Comprueba la configuración de Supabase.')
  return data
}
