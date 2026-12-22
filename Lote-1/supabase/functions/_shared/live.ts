import { game, mix, pick } from './catalog.ts'
import type { History } from './types.ts'
import { fresh } from './puzzle.ts'
import { categories, forbidden, twists, movies, scenes, gadgets, ideas } from './content/party.ts'
import words from './content/words.json' with { type: 'json' }
export function livePrompt(id: number, h: History) {
  const get = (pool: string[], n = 1) => Array.from({ length: n }, () => fresh(pool, h)).join(' · ')
  switch (id) {
    case 43:
      return 'Letra ' + pick([...'ABCDEFGHILMNOPRSTUV'])
    case 44:
      return 'Sílaba ' + pick('MA,LO,TU,PA,RE,MO,TA,SI,CA,NA,CO,TO,PE,LE'.split(','))
    case 45:
    case 96:
      return get(categories)
    case 46:
      return 'Empieza con ' + fresh(words, h)
    case 50:
      return mix([...'AEIOU', ...mix([...'LRMTNSBCDJP']).slice(0, 4)]).join(' ')
    case 61:
      return pick([
        'Rafa Nadal',
        'Shakira',
        'Rosalía',
        'Pablo Picasso',
        'Fernando Alonso',
        'David Bisbal',
        'Albert Einstein',
      ])
    case 62:
      return 'Imita un gesto habitual de alguien de la mesa con su permiso.'
    case 63:
      return get(movies)
    case 64:
      return get(gadgets)
    case 65:
      return get(words, 5)
    case 66:
      return get(ideas)
    case 67:
      return 'Canta sobre ' + get(categories).toLowerCase()
    case 68:
      return 'Habla de ' + get(categories).toLowerCase()
    case 69:
      return (
        pick(['Con alegría', 'Con miedo', 'Con sorpresa', 'Con enfado', 'Con tristeza']) +
        ' · ' +
        get(scenes)
      )
    case 70:
      return 'Usa solo gestos y sonidos. Sin contacto físico.'
    case 101:
      return get(twists)
    case 102:
      return 'Empieza por la Z y acaba en la A. Recuerda la Ñ.'
    case 103:
      return '¿Te gusta viajar? ¿Tienes hambre? ¿Sueles cantar? ¿Duermes bien? Seguid preguntando por turnos.'
    case 104:
      return 'Evita la ' + pick([...'AEIOU']) + ' al hablar de ' + get(categories).toLowerCase()
    case 105:
      return pick([
        'Un pingüino en patinete',
        'Un dragón con gafas',
        'Una casa en un árbol',
        'Un elefante en bicicleta',
        'Un barco en una botella',
      ])
    case 107:
      return mix([
        'Cumpleaños feliz',
        'La Macarena',
        'La Bamba',
        'Resistiré',
        'Vivir mi vida',
        'La cucaracha',
        'Mediterráneo',
        'La bicicleta',
      ])
        .slice(0, 4)
        .join(' · ')
    case 108:
      return get(words, 5)
    case 109:
      return Array.from({ length: 3 }, () => get(forbidden)).join(' / ')
    case 110:
      return '¿Qué hora es? ¿Qué comes? ¿Dónde estás? ¿Cuántas manos tienes? Seguid con preguntas rápidas.'
    default:
      return game(id).win
  }
}
