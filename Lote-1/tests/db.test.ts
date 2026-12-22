import { it, expect } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import fs from 'node:fs'
import { newRoom, processRoom, type RequestData } from '../supabase/functions/_shared/room.ts'
import { initial } from '../supabase/functions/_shared/catalog.ts'
const profile = { avatar: '🐯', name: 'Ana', team: 0 },
  config = { ...initial }
const b = { op: 'create', profile, config } as RequestData
it('compila SQL, confirma las relaciones, rechaza una versión gastada y deniega lectura', async () => {
  const sql = new PGlite()
  try {
    await sql.exec(
      "create role anon;create role authenticated;create role service_role bypassrls; create schema auth;create function auth.uid() returns uuid language sql as 'select null::uuid';create publication supabase_realtime;",
    )
    await sql.exec(fs.readFileSync('supabase/migrations/20260101000000_mesas.sql', 'utf8'))
    const { room } = newRoom(b, Date.now(), crypto.randomUUID())
    const save = async (previous: number) =>
      (
        await sql.query<{ ok: boolean }>('select public.guardar_mesa($1,$2,true) ok', [
          JSON.stringify(room),
          previous,
        ])
      ).rows[0].ok
    expect(await save(0)).toBe(true)
    expect(await save(0)).toBe(false)
    processRoom(
      room,
      { ...b, op: 'join', profile: { ...profile, name: 'Eva' } },
      Date.now(),
      crypto.randomUUID(),
    )
    expect(await save(1)).toBe(true)
    processRoom(
      room,
      { ...b, op: 'act', nonce: 'inicio', action: { type: 'start', key: '' } },
      Date.now(),
      Object.keys(room.keys)[0],
    )
    expect(await save(2)).toBe(true)
    expect((await sql.query('select * from public.jugadores')).rows.length).toBe(2)
    expect((await sql.query('select * from public.movimientos')).rows.length).toBe(2)
    await sql.exec('set role authenticated')
    await expect(sql.query('select * from public.salas')).rejects.toThrow()
    await expect(sql.query('update public.jugadores set saldo=99999')).rejects.toThrow()
    await expect(save(3)).rejects.toThrow()
  } finally {
    await sql.close()
  }
}, 30000)
it('aísla salas, deduplica solicitudes e intercambia el anfitrión al desconectar', () => {
  const now = Date.now(),
    { room, response } = newRoom(b, now)
  const { room: other } = newRoom(b, now)
  const who = response.session.token
  expect(() => processRoom(other, { ...b, op: 'sync', token: who }, now)).toThrow()
  const guest = processRoom(
    room,
    { ...b, op: 'join', profile: { ...profile, name: 'Berta' } },
    now + 50000,
  ).response.session
  const act = {
    ...b,
    op: 'act',
    token: who,
    nonce: 'unique',
    action: { type: 'lock', key: '' },
  } as RequestData
  processRoom(room, act, now)
  processRoom(room, act, now)
  expect(room.state.locked).toBe(true)
  processRoom(room, { ...b, op: 'sync', token: guest.token }, now + 61000)
  expect(room.state.host).toBe(guest.id)
  expect(() => processRoom(room, { ...act, token: 'tv', watch: room.watch }, now + 62000)).toThrow()
})
