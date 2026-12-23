import { holidayGreeting } from './events'
// Notitas sorpresa: mensajes cariñosos que aparecen de vez en cuando, sin interrumpir.
// - Cada evento tiene solo una probabilidad de mostrar algo (no siempre).
// - Entre una notita y otra hay al menos unos minutos de calma, y como mucho unas pocas por sesión.
// - Los "logros" (primera compra, primer 3 estrellas…) salen una sola vez en la vida, como sorpresa.

export const NICKNAMES = ['Rachel', 'Rachi', 'Rachita', 'Rachelina', 'Rachiii', 'Natt', 'Nataly', 'Naty']
const EMOJIS = ['🌸', '💖', '✨', '🎀', '🍓', '🧸', '🌷', '💕', '🦋', '🍰', '🐰', '🫶', '🌼', '💫', '🍒', '☁️', '🐱', '🌙']

export type SweetEvent =
  | 'buy' | 'save' | 'dress' | 'daily' | 'levelup' | 'runway' | 'stars3' | 'hello' | 'client'
export interface SweetNote { id: number; text: string; emoji: string; special?: boolean }

const LINES: Record<SweetEvent, string[]> = {
  buy: ['¡Qué buen gusto, {n}!', 'Eso te va a quedar precioso, {n}', 'Elección perfecta, {n}', 'Tu armario está cada vez más lindo, {n}'],
  save: ['Ese look quedó precioso, {n}', '¡Muy bien hecho, {n}!', 'Guardado con mucho amor, {n}', 'Qué ojo para combinar, {n}'],
  dress: ['Vas increíble, {n}', 'Me encanta esa combinación, {n}', 'Qué estilazo, {n}', 'Esto se está poniendo muy lindo, {n}', 'Tienes un talento, {n}'],
  daily: ['Qué lindo verte hoy, {n}', 'Te estaba esperando, {n}', 'Hoy también vas a brillar, {n}'],
  levelup: ['¡Muy bien hecho, {n}! Subiste de nivel', '¡Cada vez más pro, {n}!'],
  runway: ['¡Qué bonito desfile, {n}!', 'Los jueces quedaron encantados, {n}', '¡Muy bien hecho, {n}!'],
  stars3: ['¡Muy bien hecho, {n}! Tres estrellitas', '¡Perfecta, {n}!', 'Nadie desfila como tú, {n}'],
  hello: [],
  client: ['¡Tu clienta salió feliz, {n}!', 'Qué talento tienes, {n}', 'La boutique más linda es la tuya, {n}', '¡Muy bien hecho, {n}!'],
}
const CHANCE: Record<SweetEvent, number> = { buy: 0.35, save: 0.6, dress: 0.05, daily: 0.7, levelup: 1, runway: 0.35, stars3: 0.85, hello: 0.6, client: 0.45 }

// logros únicos: aparecen siempre (una sola vez) y con un brillo especial
export const MILESTONES: Record<string, string> = {
  firstBuy: 'Tu primera compra, {n}. ¡Que sea la primera de muchas!',
  buy10: '¡Ya compraste 10 prendas, {n}! Tu armario es un sueño',
  buy30: '30 prendas nuevas, {n}. Eres toda una fashionista',
  firstLook: 'Tu primer look guardado, {n}. Qué orgullo',
  looks5: '¡Cinco looks guardados, {n}! Ya tienes colección',
  first3: '¡Tus primeras tres estrellas, {n}! Muy bien hecho',
  allOpen: 'Desbloqueaste todos los desafíos, {n}. ¡Eres increíble!',
  all3: 'Tres estrellas en todos los desafíos, {n}. La reina de la pasarela',
  streak3: 'Tres días seguidos, {n}. Me encanta verte por aquí',
  streak7: '¡Una semana entera, {n}! Eres lo máximo',
  night: 'Jugando de noche, {n}… no te desveles mucho',
  firstHappy: 'Tu primera clienta encantada, {n}. ¡La boutique ya es famosa!',
  clients10: '¡Diez clientas atendidas, {n}! Toda una diseñadora'
}

const KEY = 'armario-rachi-sweet'
interface Memory { done: string[]; hello?: string }
function load(): Memory {
  try { return { done: [], ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return { done: [] } }
}
function store(m: Memory) { try { localStorage.setItem(KEY, JSON.stringify(m)) } catch { /* sin espacio */ } }
export function resetSweet() { try { localStorage.removeItem(KEY) } catch { /* nada */ } }

const COOLDOWN = 150_000 // 2.5 min de calma entre notitas normales
const SESSION_MAX = 6
let last = -Infinity
let shown = 0
let seq = 0
let lastName = ''
let lastLine = ''
const listeners = new Set<(n: SweetNote) => void>()
export function onSweet(fn: (n: SweetNote) => void) { listeners.add(fn); return () => { listeners.delete(fn) } }

const pick = <T,>(a: T[], avoid?: T) => {
  const pool = a.length > 1 ? a.filter((x) => x !== avoid) : a
  return pool[Math.floor(Math.random() * pool.length)]
}
function fill(line: string) {
  const n = pick(NICKNAMES, lastName)
  lastName = n
  return line.replace('{n}', n)
}
function emit(text: string, special: boolean, delay: number) {
  const note: SweetNote = { id: ++seq, text, emoji: pick(EMOJIS), special }
  window.setTimeout(() => listeners.forEach((fn) => fn(note)), delay)
}
// un poquito de espera para que llegue después del efecto principal, como algo inesperado
const later = () => 900 + Math.random() * 1400

/** Posible notita por un evento del juego. */
export function sweet(ev: SweetEvent) {
  const now = Date.now()
  if (now - last < COOLDOWN || shown >= SESSION_MAX) return
  if (Math.random() > CHANCE[ev]) return
  let line: string
  if (ev === 'hello') {
    const m = load()
    const today = new Date().toDateString()
    if (m.hello === today) return
    store({ ...m, hello: today })
    const h = new Date().getHours()
    line = holidayGreeting() ?? (h < 6 ? 'Hola, {n}… ¿no puedes dormir? Vamos a vestirnos lindo' : h < 12 ? 'Buenos días, {n}' : h < 19 ? 'Buenas tardes, {n}' : 'Buenas noches, {n}')
  } else {
    line = pick(LINES[ev], lastLine)
  }
  lastLine = line
  last = now
  shown++
  emit(fill(line), false, ev === 'hello' ? 2200 : later())
}

/** Logro único: si aún no se ha mostrado, aparece (respetando una calma mínima). */
export function milestone(id: keyof typeof MILESTONES) {
  const m = load()
  if (m.done.includes(id)) return
  store({ ...m, done: [...m.done, id] })
  last = Date.now()
  shown++
  emit(fill(MILESTONES[id]), true, later())
}
