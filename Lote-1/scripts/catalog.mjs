import fs from 'node:fs'
const root = 'supabase/functions/_shared/minis/'
const lines = Array.from(fs.readFileSync('ESPECIFICACION.txt', 'utf8').matchAll(/^(\d+)\. (.+)$/gm))
  .filter((x) => /^\p{Lu}\p{Ll}/u.test(x[2]))
  .slice(0, 120)
const names = [
  '¡En verde!|El color clave|Toque frenético|Diez a ciegas|Al milímetro|Del 1 al 20|Círculos fugaces|Solo pares|La figura clave|Al revés',
  'Cifras de memoria|Secuencia de colores|Lista de palabras|Orden inverso|Cada cosa en su sitio|¿Qué falta?|Parejas ocultas|Matrícula exprés|Luces en la cuadrícula|Una historia breve',
  'Vuelta al mundo|Viaje en el tiempo|En el laboratorio|En la grada|Cámara y acción|Dando la nota|A todo motor|Rincones de España|Planeta vivo|Verdadero o falso',
  'Cálculo exprés|Tablas a toda velocidad|Sin resto|¿Qué viene después?|El número perdido|Pura lógica|De menor a mayor|Caza el error|Tantos por ciento|La cifra objetivo',
  'Letras revueltas|Sin vocales|Empieza por…|La sílaba oculta|De la misma familia|Palabras encadenadas|Mismo significado|Los opuestos|Diccionario inverso|Nueve letras',
  'Cara de póquer|A la pata coja|Torre de monedas|Canasta de papel|Pulso de acero|La botella de pie|Que no caiga|Pirámide de vasos|Carrera de cucharas|En la línea',
  'Una cara conocida|¿Quién del grupo?|Cine mudo|Te lo vendo|Cinco palabras|Defiende lo imposible|Canción improvisada|Treinta sin parar|A flor de piel|Hazme reír',
  '¿Cuántos habitantes?|De ciudad a ciudad|A ojo de buen cubero|El precio justo|Año de estreno|Caballos de potencia|Tocando el cielo|Minutos de música|Lluvia de puntos|A toda velocidad',
  'El emoji diferente|Número camuflado|Tinta traicionera|Busca las diferencias|Figuras superpuestas|A contraluz|Píxel a píxel|Sigue la bola|El laberinto|Aguja en un pajar',
  'Piedra, papel o tijera|Tres en raya|Pulgares en duelo|Batalla de cálculo|Preguntas relámpago|Guerra de palabras|Carrera de memoria|Duelo de precisión|Cuatro en línea|En la diana',
  'Trabalenguas|De la Z a la A|Ni sí ni no|Vocal prohibida|Dibujo a ciegas|Cine en emojis|A tararear|Lee mis labios|Palabras prohibidas|Todo al revés',
  'Cinco cajas|Dados al límite|Veintiuno|Seguro o sorpresa|Código secreto|Campo de trampas|¿Compartir o traicionar?|Subasta a ciegas|La mejor mano|El camino del tesoro',
]
  .join('|')
  .split('|')
const times = [
  8, 10, 10, 14, 12, 30, 15, 12, 10, 12, 20, 20, 25, 20, 20, 15, 45, 20, 20, 30, 25, 25, 25, 25, 25, 25,
  25, 25, 25, 20, 20, 20, 20, 20, 20, 30, 15, 20, 25, 60, 25, 25, 30, 30, 30, 30, 20, 20, 25, 45, 30, 30,
  45, 30, 30, 30, 30, 45, 30, 30, 30, 30, 45, 30, 45, 30, 30, 30, 30, 30, 20, 20, 20, 20, 20, 20, 20, 20,
  12, 20, 12, 15, 12, 30, 20, 15, 15, 15, 30, 15, 25, 25, 10, 20, 25, 30, 20, 12, 30, 15, 30, 30, 30, 30,
  45, 20, 30, 30, 30, 30, 15, 30, 30, 15, 60, 30, 15, 20, 20, 30,
]
const materials = {
  53: 'Monedas',
  54: 'Papel y papelera',
  55: 'Cuchara',
  56: 'Botella de plástico con un poco de agua',
  57: 'Globo',
  58: 'Seis vasos de plástico',
  59: 'Cuchara y papel',
  60: 'Mesa, moneda y cinta',
  105: 'Papel y lápiz',
}
const criteria = {
  1: 'Reacciona antes que el resto. Si te anticipas, fallas.',
  2: 'El menor tiempo de reacción sin anticiparse.',
  3: 'Más pulsaciones válidas.',
  4: 'El menor error respecto a 10 s.',
  5: 'El menor error respecto a 7,50 s.',
  6: 'Más números seguidos en menos tiempo.',
  7: 'Más círculos atrapados.',
  8: 'Suma aciertos y evita fallos.',
  9: 'Reacciona antes sin anticiparte.',
  10: 'Más direcciones acertadas.',
  17: 'Más parejas en menos intentos.',
  40: 'Acércate lo máximo posible. Cada número se usa una vez.',
  43: 'Más palabras válidas sin repetir.',
  44: 'Más palabras válidas sin repetir.',
  45: 'Más elementos válidos sin repetir.',
  46: 'Empieza con la última sílaba anterior. Gana quien más encadene.',
  50: 'Más letras en una palabra aceptada por el grupo.',
  51: 'Aguanta más tiempo sin reírte.',
  52: 'Mantén el equilibrio más tiempo junto a un apoyo firme.',
  53: 'La torre más alta que se mantenga en pie.',
  54: 'Más aciertos desde la misma distancia.',
  55: 'Más tiempo sin que caiga.',
  56: 'Más aterrizajes correctos.',
  57: 'Más tiempo sin tocar el suelo.',
  58: 'Monta y desmonta más pirámides de 3, 2 y 1 vasos.',
  59: 'Más trayectos sin caída, caminando.',
  60: 'La moneda más cerca de la marca sin caer.',
  91: 'Vence en tres manos. Los empates se repiten.',
  92: 'Completa una fila, columna o diagonal.',
  93: 'Más pulsaciones válidas.',
  96: 'Más respuestas válidas sin repetir.',
  98: 'El menor error respecto a 7,50 s.',
  99: 'Alinea cuatro en horizontal, vertical o diagonal.',
  100: 'Más dianas alcanzadas.',
  101: 'Más lecturas perfectas.',
  102: 'Más letras seguidas en orden correcto.',
  103: 'Más respuestas sin fallar.',
  104: 'Más tiempo sin usar la vocal.',
  107: 'Más títulos adivinados por el grupo.',
  108: 'Más palabras adivinadas por el grupo.',
  109: 'Más palabras adivinadas sin usar las prohibidas.',
  110: 'Más respuestas incorrectas válidas.',
  111: 'La caja con más puntos.',
  112: 'Suma más puntos. Un 1 borra el acumulado.',
  113: 'La mejor mano sin superar 21. El as vale uno.',
  114: 'Más puntos tras elegir.',
  115: 'Acierta el código en menos intentos.',
  116: 'Acumula puntos y plántate antes de una trampa.',
  117: 'Los dos comparten 50 puntos cada uno. Un traidor gana 80 y el otro 0. Dos traidores ganan 10 cada uno.',
  118: 'La puja más alta se lleva el valor oculto menos su oferta. Los demás conservan 0.',
  119: 'Trío supera a pareja y pareja a carta alta. Desempata la carta más alta.',
  120: 'Asegura más puntos. Una caída hace perder todo.',
}
let modules = [],
  imports = []
for (const [, n, text] of lines) {
  const id = +n,
    live =
      (id >= 51 && id <= 70) ||
      [43, 44, 45, 46, 50, 96, 101, 102, 103, 104, 105, 107, 108, 109, 110].includes(id)
  const vote = (id >= 61 && id <= 70) || id === 105
  const win =
    criteria[id] ||
    (vote
      ? 'Gana la actuación con más votos anónimos.'
      : id >= 71 && id <= 80
        ? 'La menor diferencia con el valor real.'
        : 'Más aciertos y, a igualdad, menos tiempo.')
  const o = {
    id,
    name: names[id - 1],
    instructions: text,
    seconds: times[id - 1],
    win,
    live,
    vote,
    material: materials[id] || '',
    duel: (id >= 91 && id <= 100) || id === 117,
  }
  fs.writeFileSync(root + n + '.ts', 'export default ' + JSON.stringify(o) + '\n')
  imports.push('import g' + n + " from './" + n + ".ts'")
  modules.push('g' + n)
}
fs.writeFileSync(
  root + 'index.ts',
  imports.join('\n') + '\nexport default [' + modules.join(',') + ']\n',
)
