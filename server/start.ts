import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { api } from './api.ts'
const base = resolve('dist') + sep
const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
}
const port = Number(process.env.PORT || 3000)
createServer(async (req, res) => {
  const path = new URL(req.url || '/', 'http://localhost').pathname
  if (path === '/api') {
    api(req, res)
    return
  }
  const file = resolve(base, path === '/' ? 'index.html' : path.slice(1))
  try {
    if (!file.startsWith(base)) throw Error()
    const contents = await readFile(file)
    res.writeHead(200, {
      'Content-Type': mime[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(contents)
  } catch {
    res.writeHead(404)
    res.end('Recurso no disponible')
  }
}).listen(port, '0.0.0.0', () => console.log('El Casino de los Retos · http://localhost:' + port))
