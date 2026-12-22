import { createClient } from 'npm:@supabase/supabase-js@2.121.0'
import { newRoom, processRoom, type Room, type RequestData } from '../_shared/room.ts'
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Cache-Control': 'no-store',
  'Content-Type': 'application/json',
}
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers })
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers })
  try {
    const token = req.headers.get('Authorization')?.replace(/^Bearer /, '')
    if (!token || req.method !== 'POST') return json({ error: 'Falta la sesión' }, 401)
    const {
      data: { user },
      error,
    } = await db.auth.getUser(token)
    if (!user || error) return json({ error: 'Renueva la sesión' }, 401)
    const raw = await req.text()
    if (raw.length > 16384) return json({ error: 'Solicitud demasiado larga' }, 413)
    const b: RequestData = JSON.parse(raw)
    if (b.op === 'create')
      await db
        .from('salas')
        .delete()
        .lt('acceso', new Date(Date.now() - 86400000).toISOString())
    for (let i = 0; i < 8; i++) {
      let room: Room,
        reply,
        old = 0,
        actualizar = true
      if (b.op === 'create') {
        const x = newRoom(b, Date.now(), user.id)
        room = x.room
        reply = x.response
        if (room.code === room.watch) continue
      } else {
        const { data, error } = await db
          .from('salas')
          .select('datos')
          .eq(b.op === 'watch' ? 'pantalla' : 'codigo', b.code)
          .maybeSingle()
        if (error || !data) return json({ error: 'Sala no encontrada' }, 404)
        room = data.datos
        old = room.version
        const before = JSON.stringify(room.state)
        const x = processRoom(room, b, Date.now(), user.id)
        if (!x.changed) return json(x.response)
        actualizar = before !== JSON.stringify(room.state)
        reply = x.response
      }
      const { data, error } = await db.rpc('guardar_mesa', {
        documento: room,
        anterior: old,
        actualizar,
      })
      if (error) return json({ error: 'No se han podido guardar los cambios' }, 500)
      if (data) return json(reply)
      await new Promise((r) => setTimeout(r, 15 + Math.random() * 50))
    }
    return json({ error: 'La sala está ocupada. Inténtalo otra vez.' }, 409)
  } catch (e) {
    return json(
      { error: e instanceof Error && e.constructor === Error ? e.message : 'Datos no válidos' },
      400,
    )
  }
})
