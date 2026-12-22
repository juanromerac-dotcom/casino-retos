import { DatabaseSync } from 'node:sqlite'
import type { RequestListener } from 'node:http'
import { newRoom, processRoom, type Room, type RequestData } from '../supabase/functions/_shared/room.ts'
import { check } from '../supabase/functions/_shared/catalog.ts'

import { resolve } from 'node:path'
const db = new DatabaseSync(process.env.ROOM_DB || resolve(process.cwd(), '../.casino.sqlite'))
db.exec(
  'CREATE TABLE IF NOT EXISTS rooms(code TEXT PRIMARY KEY, watch TEXT UNIQUE, touched INTEGER NOT NULL, data TEXT NOT NULL)',
)
const prune = () => db.prepare('DELETE FROM rooms WHERE touched < ?').run(Date.now() - 86400000)
prune()
setInterval(prune, 3600000).unref()
function handle(b: RequestData) {
  const now = Date.now()
  if (b.op === 'create') {
    for (let i = 0; i < 8; i++) {
      const { room: r, response } = newRoom(b, now)
      if (
        r.code === r.watch ||
        db
          .prepare('SELECT code FROM rooms WHERE code IN (?,?) OR watch IN (?,?)')
          .get(r.code, r.watch, r.code, r.watch)
      )
        continue
      db.prepare('INSERT INTO rooms VALUES(?,?,?,?)').run(r.code, r.watch, now, JSON.stringify(r))
      return response
    }
    throw Error('Vuelve a crear la sala')
  }
  check(/^\d{6}$/.test(b.code), 'Código no válido')
  const row = db
    .prepare('SELECT data FROM rooms WHERE ' + (b.op === 'watch' ? 'watch' : 'code') + '=?')
    .get(b.code)
  check(row, 'No se ha encontrado esa sala')
  const room: Room = JSON.parse(String(row.data))
  const { changed, response } = processRoom(room, b, now)
  if (changed)
    db.prepare('UPDATE rooms SET data=?,touched=? WHERE code=?').run(
      JSON.stringify(room),
      now,
      room.code,
    )
  return response
}
export const api: RequestListener = async (req, res) => {
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  try {
    check(
      req.method === 'POST' && req.headers['content-type']?.startsWith('application/json'),
      'Solicitud no válida',
    )
    let data = ''
    req.setEncoding('utf8')
    for await (const chunk of req) {
      data += chunk
      check(data.length < 16384, 'Solicitud demasiado larga')
    }
    db.exec('BEGIN IMMEDIATE')
    try {
      const response = handle(JSON.parse(data))
      db.exec('COMMIT')
      res.end(JSON.stringify(response))
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  } catch (e) {
    res.statusCode = 400
    res.end(
      JSON.stringify({
        error: e instanceof Error && e.constructor === Error ? e.message : 'Datos no válidos',
      }),
    )
  }
}
