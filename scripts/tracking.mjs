import fs from 'node:fs'
import { catalog } from '../supabase/functions/_shared/catalog.ts'
const req = fs.readFileSync('ESPECIFICACION.txt', 'utf8')
const rows = [...req.matchAll(/^(\d+)\. (.+)$/gm)]
  .filter((x) => /^\p{Lu}\p{Ll}/u.test(x[2]))
  .slice(0, 120)
const table = rows
  .map(([, i, s]) => {
    const g = catalog[Number(i) - 1]
    if (!g || g.id !== +i) throw new Error('Falta el módulo ' + i)
    const kind = g.vote
      ? 'Votación'
      : g.live
        ? 'Validación manual'
        : [91, 92, 99, 117, 118].includes(g.id)
          ? 'Digital con rival'
          : 'Digital'
    return (
      '|' +
      i +
      '|' +
      s +
      '|' +
      kind +
      '|Simulado|Simulado|Renderizado|' +
      (g.live ? 'Revisar la dinámica con un grupo.' : 'Pendiente uso táctil en dispositivos reales.') +
      '|'
    )
  })
  .join('\n')
fs.writeFileSync(
  'PRUEBAS.md',
  '# Control de las 120 pruebas\n\nCada fila corresponde a un módulo implementado. Los recorridos automatizados ejecutan el motor en los tres niveles, por turnos y en sala. La vista de TV se renderiza con datos de espectador durante las apuestas y el reto. Las validaciones y votaciones están simuladas. El renderizado no mide la legibilidad en un televisor real.\n\nPlaywright ha probado el recorrido completo en Chromium con una muestra del catálogo. No se ha jugado manualmente cada prueba ni se ha comprobado cada una en iPhone, Android o Smart TV. En PROGRESO.md se indican las limitaciones comunes.\n\n|N.º|Prueba implementada|Tipo|Un dispositivo|Móviles|TV|Comprobación pendiente|\n|---|---|---|---|---|---|---|\n' +
    table +
    '\n',
)
