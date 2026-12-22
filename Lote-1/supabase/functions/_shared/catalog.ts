import games from './minis/index.ts'
export const cats = [
  'Reflejos y velocidad',
  'Memoria',
  'Cultura general',
  'Agilidad mental',
  'Palabras y vocabulario',
  'Habilidad física',
  'Creatividad',
  'Estimación y precisión',
  'Percepción visual',
  'Duelos',
  'Pruebas divertidas',
  'Suerte y estrategia',
]
export const symbols = ['⚡', '🧠', '🌍', '🧮', '🔤', '🏅', '🎭', '🎯', '👁️', '⚔️', '🎉', '🎲']
export const levels = ['Fácil', 'Media', 'Difícil', 'Mixta']
export const filters = [
  'Desde el sofá',
  'Sin materiales',
  'Sin hacer ruido',
  'Solo digitales',
  'Solo presenciales',
  'Familiar',
  'Fiesta',
  'Cultura general',
  'Competitivo',
  'Automoción',
]
export const avatars = Array.from(
  '🦁🐯🦊🐼🐵🐸🐨🦄🐲🦉🐺🐶🐱🐰🐙🐧🦖🐻🐮🐷🐹🦋🐝🦈🤖👽🤠😎🤩🥳👑💎🚀🏎🎸⚽',
)
export const teams = [
  'Esmeralda',
  'Rubí',
  'Zafiro',
  'Amatista',
  'Oro',
  'Plata',
  'Ónix',
  'Coral',
  'Jade',
  'Perla',
]
export const catalog = games.map((g) => ({ ...g, cat: Math.floor((g.id - 1) / 10) }))
export const game = (id: number) => catalog[id - 1]
export type Challenge = ReturnType<typeof game>
export const numeric = (n: number) => Array.from({ length: n }, (_, i) => i)
export const rand = (n: number) => Math.floor(Math.random() * n)
export const pick = <T>(a: T[]) => a[rand(a.length)]
export function mix<T>(a: T[]) {
  const result = [...a]
  for (let i = result.length - 1; i > 0; i--) {
    const j = rand(i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
export const initial = {
  bank: 1000,
  rounds: 10,
  level: 3,
  teams: false,
  min: 10,
  max: 0,
  betTime: 30,
  special: 5,
  wild: true,
  recover: true,
  timeout: 60,
  cats: numeric(12),
  filters: [] as number[],
}
export type Config = typeof initial
export function compatible(c: Config) {
  return catalog.filter(
    (g) =>
      c.cats.includes(g.cat) &&
      c.filters.every(
        (f) =>
          [
            ![52, 54, 56, 57, 59, 63, 69].includes(g.id),
            !g.material,
            !g.live || [51, 52, 53, 55, 60, 63, 105, 108].includes(g.id),
            !g.live,
            g.live,
            ![52, 56, 59, 62, 70, 117].includes(g.id),
            [0, 5, 6, 9, 10, 11].includes(g.cat),
            g.cat === 2,
            !g.vote && g.cat !== 11,
            [18, 27, 76].includes(g.id),
          ][f],
      ),
  )
}
export function check(ok: unknown, msg = 'Acción no permitida'): asserts ok {
  if (!ok) throw new Error(msg)
}
export function valid(c: Config) {
  for (const [k, v] of Object.entries(initial)) {
    const value = c[k as keyof Config]
    check(
      typeof value === typeof v &&
        (typeof v !== 'number' ||
          (Number.isSafeInteger(value) && Number(value) >= 0 && Number(value) <= 1000000)),
      'Revisa los ajustes de la partida',
    )
  }
  check(
    c.bank >= c.min && c.min > 0 && (!c.max || c.max >= c.min) && c.level < 4 && c.timeout >= 10,
    'Revisa el saldo, los límites y la dificultad',
  )
  check(
    Array.isArray(c.cats) &&
      c.cats.length <= 12 &&
      Array.isArray(c.filters) &&
      c.filters.length <= filters.length &&
      compatible(c).length,
    'Los filtros no dejan ninguna prueba disponible',
  )
}
export const events = [
  'Bote acumulado',
  'Premio doble',
  'El rey de la mesa',
  'Venganza',
  'Regalo de la banca',
  'Comodín sorpresa',
  'Muerte súbita',
  'Apuesta ciega',
  'Alianzas',
  'Gran torneo',
  'Remontada',
  'Gran premio',
  'Todos contra todos',
  'Doble desafío',
  'El misterioso',
  'Especialistas',
  'Contrarreloj',
  'La revancha',
]
export const powers = [
  'Seguro',
  'Multiplicador',
  'Segunda oportunidad',
  'Cinco segundos más',
  'Cambio de prueba',
  'Espía',
  'Protección',
  'Elección de categoría',
  'Mitad y mitad',
  'Ayuda de un compañero',
  'Cambio de rival',
  'Repetir pregunta',
  'Pista extra',
  'Premio doble',
  'Comodín sorpresa',
]
export const hints = [
  'Recupera lo apostado si fallas.',
  'La banca dobla tu beneficio neto si aciertas.',
  'Repite un intento fallido.',
  'Añade 5 s al reloj.',
  'Sustituye el reto antes de apostar.',
  'Mira una apuesta ya confirmada.',
  'Evita la siguiente penalización.',
  'Escoge el tema del próximo reto.',
  'Quita dos opciones falsas.',
  'Puedes consultar a una persona durante 5 s extra.',
  'Elige un contrincante distinto.',
  'Reinicia el tiempo de la pregunta.',
  'Descubre la primera letra de la respuesta.',
  'La banca dobla tu premio por ganar.',
  'Cámbialo por una nueva habilidad.',
]

export const rules = [
  'Se juega también el bote sin acertantes de rondas anteriores.',
  'La banca duplica el premio por victoria.',
  'El líder defiende su puesto frente a toda la mesa.',
  'La última persona de la clasificación elige rival.',
  'La banca reparte entre 25 y 200 fichas por persona.',
  'Cada participante recibe un comodín nuevo.',
  'Quien falle queda fuera. Si aciertan todos, sale quien obtenga la peor puntuación.',
  'Solo conoceréis la categoría antes de cerrar las apuestas.',
  'Jugáis por parejas. Con un número impar habrá un trío. Cuenta la media del grupo.',
  'Duelo por parejas consecutivas en el orden de la lista. Los ganadores pasan de fase.',
  'Las dos últimas personas compiten por 150 fichas.',
  'El premio incluye 500 fichas adicionales.',
  'Toda la mesa compite por el premio.',
  'Para cobrar hay que superar dos retos consecutivos. Si nadie lo consigue, se anula la ronda.',
  'La banca revelará el premio al terminar.',
  'Cada participante elige una categoría digital. Ganan los aciertos y después el menor tiempo.',
  'Tres retos de hasta 15 segundos cada uno. Gana quien supere más, después el menor tiempo.',
  'Se repite el enfrentamiento anterior con una prueba distinta.',
]
export const privatePrompt = (id: number) => [61, 62, 63, 107, 108, 109].includes(id)
export function nonce() {
  return (
    crypto.randomUUID?.() ||
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(
      '',
    )
  )
}
