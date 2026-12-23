// Modo "Boutique": llega una clienta con un pedido, la vestimos y ella califica el trabajo.
import { ITEM_BY_ID, MULTI_SLOTS, type SlotId, type Tag } from '../data/catalog'
import type { Challenge } from './challenges'
import { scoreOutfit } from './challenges'
import { activeEvent } from './events'
import { DEFAULT_OUTFIT, type Outfit } from './state'

export interface Build { sx: number; sy: number }

interface Request {
  id: string
  /** lo que dice al llegar */
  text: string
  short: string
  tags: [Tag, Tag, Tag]
  scenes: string[]
  /** algo que pidió sí o sí */
  must?: { slots: SlotId[]; label: string }
}

export interface Client {
  id: string
  name: string
  emoji: string
  role: string
  color: string
  look: Pick<Outfit, 'skin' | 'hair' | 'face'>
  /** rasgos que son parte de ella (no se quitan) */
  traits: string[]
  /** ropa con la que llega */
  arrival: string[]
  build: Build
  requests: Request[]
  /** solo aparece durante este evento de temporada */
  season?: string
  /** tintes de sus rasgos (p. ej. pecas más marcadas) */
  tints?: Record<string, string>
}

const face = (f: Partial<Outfit['face']>): Outfit['face'] => ({ ...DEFAULT_OUTFIT.face, ...f })

export const CLIENTS: Client[] = [
  {
    id: 'sofia', name: 'Sofía', emoji: '💼', role: 'Oficinista con prisa', color: '#cfe0f5',
    look: { skin: '#cc9068', hair: { style: 'bob', color: '#2b1d1a', bangs: 'lado' }, face: face({ eyes: 'almendra', eyeColor: '#7a4b2a', brows: 'recta', mouth: 'labios', lipColor: '#b45a6e', blush: 0.5 }) },
    traits: ['faceitems/16'],
    arrival: ['x-top/6', 'x-bottom/3', 'x-shoes/2'],
    build: { sx: 0.98, sy: 1.02 },
    requests: [
      { id: 'entrevista', short: 'Entrevista de trabajo', text: 'Mañana tengo una entrevista de trabajo. Quiero verme seria… ¡pero linda!', tags: ['elegante', 'casual', 'romantico'], scenes: ['cafe', 'liso'], must: { slots: ['jacket'], label: 'una chaqueta o blazer' } },
      { id: 'cita', short: 'Primera cita', text: 'Tengo una cita con alguien del trabajo… ¡no le digas a nadie! Quiero verme linda sin exagerar.', tags: ['romantico', 'elegante', 'tierno'], scenes: ['cafe', 'jardin'] },
      { id: 'lluvia', short: 'Lunes de lluvia', text: 'Pronostican lluvia todo el día y tengo junta temprano. ¡Ayúdame a no morir de frío!', tags: ['cozy', 'casual', 'elegante'], scenes: ['cuarto', 'nieve'], must: { slots: ['jacket'], label: 'algo para la lluvia' } },
      { id: 'ascenso', short: 'Cena por su ascenso', text: '¡Me ascendieron! Esta noche lo celebro en un restaurante bonito.', tags: ['elegante', 'romantico', 'magico'], scenes: ['castillo', 'noche'], must: { slots: ['dress'], label: 'un vestido' } },
      { id: 'viernes', short: 'Viernes de oficina', text: 'Es viernes casual en la oficina y después voy por un café. ¡Algo cómodo con estilo!', tags: ['casual', 'cozy', 'elegante'], scenes: ['cafe', 'cuarto'] },
    ],
  },
  {
    id: 'lirio', name: 'Lirio', emoji: '🧚', role: 'Hada del bosque', color: '#e3d6f6',
    look: { skin: '#fde7d9', hair: { style: 'r8', color: '#c7a0dc', bangs: 'f6' }, face: face({ eyes: 'sonador', eyeColor: '#8a6bc4', brows: 'arco', mouth: 'serena', lipColor: '#f2a0aa', blush: 1 }) },
    traits: ['bodyparts/23'],
    arrival: ['x-dress/4', 'x-shoes/5'],
    build: { sx: 0.96, sy: 1 },
    requests: [
      { id: 'baile', short: 'Baile bajo la luna', text: 'Esta noche hay un baile de hadas bajo la luna llena. ¡Quiero brillar muchísimo!', tags: ['magico', 'fantasia', 'elegante'], scenes: ['noche', 'bosque'], must: { slots: ['wings'], label: 'alas' } },
      { id: 'reina', short: 'Coronación del bosque', text: 'Me eligieron reina de las flores por un día. ¡Necesito verme majestuosa!', tags: ['elegante', 'magico', 'natural'], scenes: ['bosque', 'castillo'], must: { slots: ['dress'], label: 'un vestido' } },
      { id: 'invierno', short: 'Primera nevada', text: 'Es mi primera nevada fuera del bosque. ¡No sé qué ponerme para no congelarme las alitas!', tags: ['cozy', 'fantasia', 'tierno'], scenes: ['nieve'], must: { slots: ['jacket'], label: 'algo calientito' } },
      { id: 'ciudad', short: 'Visita a la ciudad', text: 'Voy a la ciudad a ver cómo viven los humanos. Quiero pasar desapercibida… pero mona.', tags: ['casual', 'tierno', 'natural'], scenes: ['cafe', 'jardin'] },
      { id: 'mariposas', short: 'Picnic con mariposas', text: 'Voy a un picnic con mis amigas las mariposas. Algo fresco y natural, por favor.', tags: ['natural', 'tierno', 'fantasia'], scenes: ['jardin', 'bosque'] },
    ],
  },
  {
    id: 'kira', name: 'Kira', emoji: '🎸', role: 'Rockera conejita', color: '#f3c6d6',
    look: { skin: '#efc0a1', hair: { style: 'cola', color: '#7a2848', bangs: 'recto' }, face: face({ eyes: 'almendra', eyeColor: '#c39a2b', brows: 'recta', mouth: 'gatita', lipColor: '#9b2d48', blush: 0.4 }) },
    traits: ['bodyparts/25'],
    arrival: ['x-top/8', 'x-bottom/2', 'x-shoes/9'],
    build: { sx: 1, sy: 0.98 },
    requests: [
      { id: 'concierto', short: 'Concierto con su banda', text: '¡Mi banda toca esta noche! Quiero algo rudo… pero cute.', tags: ['rockero', 'gotico', 'tierno'], scenes: ['pasarela', 'noche'], must: { slots: ['jacket'], label: 'una chaqueta' } },
      { id: 'sesion', short: 'Sesión de fotos del disco', text: '¡Sacamos disco nuevo! Necesito un look oscuro y misterioso para la portada.', tags: ['gotico', 'rockero', 'magico'], scenes: ['noche', 'pasarela'] },
      { id: 'abuela', short: 'Comida con su abuela', text: 'Voy a comer con mi abuela y no quiero que se asuste… ¡pero sigo siendo yo!', tags: ['tierno', 'casual', 'rockero'], scenes: ['cafe', 'cuarto'] },
      { id: 'halloween', short: 'Fiesta de disfraces', text: 'Fiesta de disfraces en el bar. ¡Quiero el disfraz más cute y tenebroso!', tags: ['gotico', 'fantasia', 'tierno'], scenes: ['noche', 'bosque'], must: { slots: ['horns', 'tail', 'wings'], label: 'cuernitos, cola o alas' } },
      { id: 'festival', short: 'Festival de verano', text: 'Festival de música al aire libre. Hace calor, ¡pero no pierdo mi estilo!', tags: ['rockero', 'casual', 'playa'], scenes: ['playa', 'jardin'] },
    ],
  },
  {
    id: 'carmen', name: 'Doña Carmen', emoji: '🌹', role: 'Abuelita coqueta', color: '#f6dccb',
    look: { skin: '#f6d3bf', hair: { style: 'chongo', color: '#d9d6df', bangs: 'medio' }, face: face({ eyes: 'felices', eyeColor: '#7f8c99', brows: 'suave', mouth: 'serena', lipColor: '#c94a62', blush: 0.6, lashes: false }) },
    traits: ['faceitems/15'],
    arrival: ['x-top/7', 'x-bottom/6', 'x-jacket/5', 'x-shoes/3'],
    build: { sx: 1.03, sy: 0.96 },
    requests: [
      { id: 'boda', short: 'La boda de su nieta', text: '¡Se casa mi nieta! Quiero estar elegantísima, mijita.', tags: ['elegante', 'romantico', 'cozy'], scenes: ['castillo', 'jardin'], must: { slots: ['dress'], label: 'un vestido' } },
      { id: 'baile', short: 'Baile de salón', text: 'Hoy hay baile de danzón en la plaza. ¡Todavía tengo mis pasos, mija!', tags: ['romantico', 'elegante', 'bohemio'], scenes: ['pasarela', 'castillo'], must: { slots: ['dress'], label: 'un vestido con vuelo' } },
      { id: 'jardin', short: 'Concurso de rosas', text: 'Presento mis rosas en el concurso del barrio. Algo fresco para estar al sol.', tags: ['natural', 'romantico', 'tierno'], scenes: ['jardin'] },
      { id: 'nietos', short: 'Tarde con sus nietos', text: 'Me toca cuidar a mis nietos toda la tarde. ¡Algo cómodo para jugar en el piso!', tags: ['cozy', 'casual', 'tierno'], scenes: ['cuarto', 'jardin'] },
      { id: 'te', short: 'Tarde de té', text: 'Tarde de té y galletitas con mis amigas del barrio. Algo calientito y bonito.', tags: ['cozy', 'romantico', 'tierno'], scenes: ['cafe', 'cuarto'] },
    ],
  },
  {
    id: 'marina', name: 'Marina', emoji: '🐚', role: 'Surfista soñadora', color: '#c6ebe4',
    look: { skin: '#a86e4c', hair: { style: 'r6', color: '#73c9b9', bangs: 'f0' }, face: face({ eyes: 'brillo', eyeColor: '#3ba99c', brows: 'suave', mouth: 'abierta', lipColor: '#d9805e', blush: 0.7 }) },
    traits: ['faceitems/3'],
    tints: { 'faceitems/3': 'marcado' },
    arrival: ['x-top/9', 'x-bottom/7', 'x-shoes/5'],
    build: { sx: 0.99, sy: 1.03 },
    requests: [
      { id: 'playa', short: 'Día de playa', text: '¡Día de playa con mis amigas! Sol, olas y helado de coco.', tags: ['playa', 'casual', 'tierno'], scenes: ['playa'] },
      { id: 'acuario', short: 'Voluntaria en el acuario', text: 'Hoy ayudo en el acuario con los pingüinos. ¡Quiero algo marino y tierno!', tags: ['playa', 'tierno', 'fantasia'], scenes: ['playa', 'noche'] },
      { id: 'boda', short: 'Boda en la playa', text: 'Mi mejor amiga se casa en la playa al atardecer. ¡Algo romántico pero descalza!', tags: ['romantico', 'playa', 'elegante'], scenes: ['playa'], must: { slots: ['dress'], label: 'un vestido' } },
      { id: 'mercado', short: 'Mercadito artesanal', text: 'Vendo collares de conchitas en el mercadito del puerto. ¡Algo bohemio con mucho estilo!', tags: ['bohemio', 'natural', 'playa'], scenes: ['jardin', 'playa'], must: { slots: ['accessories'], label: 'accesorios' } },
      { id: 'fogata', short: 'Fogata al atardecer', text: 'Fogata en la playa al atardecer, con guitarra y estrellitas. Algo bohemio y cómodo.', tags: ['playa', 'bohemio', 'cozy'], scenes: ['playa', 'noche'], must: { slots: ['jacket'], label: 'algo para abrigarse' } },
    ],
  },
  {
    id: 'noelia', name: 'Noelia', emoji: '🎄', role: 'Invitada de temporada', color: '#f6d0d6', season: 'navidad',
    look: { skin: '#e3ab88', hair: { style: 'r2', color: '#9e3324', bangs: 'f9' }, face: face({ eyes: 'brillo', eyeColor: '#3f6fb5', brows: 'arco', mouth: 'sonrisa', lipColor: '#c94a62', blush: 1 }) },
    traits: ['faceitems/2'],
    arrival: ['x-top/7', 'x-bottom/5', 'x-shoes/8'],
    build: { sx: 1, sy: 1 },
    requests: [
      { id: 'nochebuena', short: 'Cena de Nochebuena', text: 'Cena de Nochebuena con toda la familia. ¡Quiero verme elegante… y calientita!', tags: ['elegante', 'cozy', 'romantico'], scenes: ['navidad', 'nieve'], must: { slots: ['jacket'], label: 'algo para el frío' } },
      { id: 'intercambio', short: 'Intercambio de regalos', text: 'Intercambio de regalos con mis amigas. Algo tierno y cómodo para comer galletas.', tags: ['cozy', 'tierno', 'casual'], scenes: ['navidad', 'cafe'] },
      { id: 'anionuevo', short: 'Fiesta de Año Nuevo', text: '¡Fiesta de Año Nuevo! Quiero brillar cuando den las doce.', tags: ['elegante', 'magico', 'romantico'], scenes: ['noche', 'castillo', 'navidad'], must: { slots: ['dress'], label: 'un vestido' } },
    ],
  },
]
export const CLIENT_BY_ID = Object.fromEntries(CLIENTS.map((c) => [c.id, c]))

export interface Visit { client: string; request: string }

export function nextVisit(last?: Visit): Visit {
  const ev = activeEvent()
  const special = ev ? CLIENTS.find((c) => c.id === ev.client) : undefined
  // durante el evento, la invitada de temporada llega seguido (sin repetir dos veces seguidas)
  if (special && last?.client !== special.id && Math.random() < 0.35) {
    return { client: special.id, request: special.requests[Math.floor(Math.random() * special.requests.length)].id }
  }
  const pool = CLIENTS.filter((c) => c.id !== last?.client && !c.season)
  const c = pool[Math.floor(Math.random() * pool.length)]
  const r = c.requests[Math.floor(Math.random() * c.requests.length)]
  return { client: c.id, request: r.id }
}

export function visitInfo(v: Visit) {
  const client = CLIENT_BY_ID[v.client] ?? CLIENTS[0]
  const request = client.requests.find((r) => r.id === v.request) ?? client.requests[0]
  return { client, request }
}

/** El pedido, con la forma de un desafío (para reutilizar el estudio y la puntuación). */
export function asChallenge(v: Visit): Challenge {
  const { client, request } = visitInfo(v)
  return {
    id: `client-${client.id}-${request.id}`,
    title: `${client.name}: ${request.short}`,
    emoji: client.emoji,
    blurb: `“${request.text}”${request.must ? ` (quiere ${request.must.label})` : ''}`,
    tags: request.tags,
    scenes: request.scenes,
    color: client.color,
  }
}

const withEquipped = (look: Client['look'], ids: string[], scene: string, tints: Record<string, string> = {}): Outfit => {
  const equipped: Outfit['equipped'] = { underwear: ['underwear/3'], brief: ['bottom/2'] }
  for (const id of ids) {
    const it = ITEM_BY_ID[id]
    if (it) equipped[it.slot] = MULTI_SLOTS.includes(it.slot) ? [...(equipped[it.slot] ?? []), id] : [id]
  }
  return { ...structuredClone(look), scene, equipped, tints: { ...tints } } as Outfit
}

/** Cómo llega a la boutique. */
export const arrivalOutfit = (c: Client) => withEquipped(c.look, [...c.arrival, ...c.traits], 'liso', c.tints)
/** Lista para vestir: en ropa interior, con sus rasgos. */
export const fittingOutfit = (c: Client) => withEquipped(c.look, c.traits, 'liso', c.tints)

export const RATINGS = [
  { min: 92, id: 'excelente', label: '¡Excelente!', emoji: '🤩', hearts: 5, tip: 140, color: '#f06292' },
  { min: 80, id: 'muybien', label: '¡Muy bien!', emoji: '😍', hearts: 4, tip: 100, color: '#ec7aa8' },
  { min: 65, id: 'bien', label: 'Bien', emoji: '😊', hearts: 3, tip: 70, color: '#b98ad8' },
  { min: 45, id: 'regular', label: 'Regular', emoji: '😐', hearts: 2, tip: 40, color: '#9aa7c4' },
  { min: 30, id: 'mal', label: 'Mal', emoji: '😕', hearts: 1, tip: 20, color: '#a3a3b8' },
  { min: 0, id: 'muymal', label: 'Muy mal', emoji: '😣', hearts: 0, tip: 10, color: '#9a8f9f' },
] as const
export type Rating = (typeof RATINGS)[number]

const COMMENTS: Record<Rating['id'], string[]> = {
  excelente: ['¡Es justo lo que soñaba! Te voy a recomendar con todas mis amigas.', '¡Me encanta! Nunca me había visto tan bonita.', '¡Perfecto! Eres la mejor estilista del mundo.'],
  muybien: ['¡Me gusta muchísimo! Casi perfecto.', '¡Qué lindo quedó! Me siento increíble.', '¡Gracias! Le diste justo en el gusto.'],
  bien: ['Está bonito, me gusta.', 'Me queda bien, gracias.', 'Lindo… aunque le faltó un poquito.'],
  regular: ['Mmm… no es lo que imaginaba, pero está bien.', 'Está bien… creo que le falta algo.', 'No me convence del todo.'],
  mal: ['Mmm… no era lo que te pedí.', 'Creo que no me entendiste bien…', 'No sé si me lo pondría…'],
  muymal: ['¡Ay, no! Esto no va para nada conmigo.', 'Mejor lo intentamos de nuevo…', '¿Seguro que esto era para mí?'],
}

export interface Verdict { score: number; rating: Rating; comment: string; tips: string[]; tip: number }

export function judgeClient(o: Outfit, v: Visit): Verdict {
  const { client, request } = visitInfo(v)
  // sus rasgos no cuentan: es la ropa lo que se califica
  const equipped: Outfit['equipped'] = {}
  for (const [slot, ids] of Object.entries(o.equipped)) {
    const rest = (ids ?? []).filter((id) => !client.traits.includes(id))
    if (rest.length) equipped[slot as SlotId] = rest
  }
  const s = scoreOutfit({ ...o, equipped }, asChallenge(v))
  let score = s.total
  const tips = [...s.notes]
  if (request.must && !request.must.slots.some((sl) => (equipped[sl]?.length ?? 0) > 0)) {
    score -= 15
    tips.unshift(`Te pidió ${request.must.label}.`)
  }
  score = Math.max(0, Math.min(100, Math.round(score)))
  const rating = RATINGS.find((r) => score >= r.min) ?? RATINGS[RATINGS.length - 1]
  const list = COMMENTS[rating.id]
  return { score, rating, comment: list[Math.floor(Math.random() * list.length)], tips: tips.slice(0, 2), tip: rating.tip }
}
