import { ITEM_BY_ID, type Tag } from '../data/catalog'
import type { Outfit } from './state'
import { allEquipped } from './state'

export interface Challenge {
  id: string
  title: string
  emoji: string
  blurb: string
  tags: Tag[]         // el primero pesa más
  scenes: string[]    // fondos que suman puntos
  color: string
}

export const CHALLENGES: Challenge[] = [
  { id: 'cafe', title: 'Primera cita en el café', emoji: '☕', blurb: 'Algo tierno y romántico para una tarde de pastelitos y café con leche.', tags: ['romantico', 'tierno', 'cozy'], scenes: ['cafe'], color: '#f6c9a8' },
  { id: 'picnic', title: 'Picnic en el jardín', emoji: '🧺', blurb: 'Sol, flores y una canasta llena de fresas. Fresca y natural.', tags: ['natural', 'tierno', 'bohemio'], scenes: ['jardin', 'bosque'], color: '#b9e0b0' },
  { id: 'lluvia', title: 'Tarde de lluvia cozy', emoji: '☔', blurb: 'Mantita, chocolate caliente y un buen libro. ¡Lo más cómodo posible!', tags: ['cozy', 'casual', 'tierno'], scenes: ['cuarto', 'nieve'], color: '#c9d8f0' },
  { id: 'playa', title: 'Día de playa', emoji: '🏖️', blurb: 'Brisa marina, arena tibia y un atardecer naranja.', tags: ['playa', 'casual', 'bohemio'], scenes: ['playa'], color: '#ffd8a8' },
  { id: 'festival', title: 'Festival bohemio', emoji: '🌻', blurb: 'Música al aire libre, flecos y mucha libertad.', tags: ['bohemio', 'natural', 'playa'], scenes: ['jardin', 'playa'], color: '#f3d28a' },
  { id: 'rock', title: 'Concierto de rock', emoji: '🎸', blurb: 'Primera fila, luces y actitud. ¡A rockear!', tags: ['rockero', 'gotico', 'casual'], scenes: ['pasarela', 'noche'], color: '#b6a6c9' },
  { id: 'hadas', title: 'Reina de las hadas', emoji: '🧚', blurb: 'El bosque te eligió como su reina. Magia y naturaleza.', tags: ['fantasia', 'magico', 'natural'], scenes: ['bosque', 'jardin'], color: '#c8ecd0' },
  { id: 'brujas', title: 'Noche de brujas', emoji: '🦇', blurb: 'Luna llena, calabazas y un toque de misterio.', tags: ['gotico', 'magico', 'fantasia'], scenes: ['noche', 'castillo'], color: '#a99cc9' },
  { id: 'sirena', title: 'Sirena del atardecer', emoji: '🧜‍♀️', blurb: 'Brillos de escamas y reflejos del mar.', tags: ['playa', 'magico', 'fantasia'], scenes: ['playa'], color: '#a8dce8' },
  { id: 'navidad', title: 'Navidad en casa', emoji: '🎄', blurb: 'Chimenea, galletas y abrazos. Cálida y adorable.', tags: ['cozy', 'tierno', 'romantico'], scenes: ['nieve', 'cuarto', 'navidad'], color: '#f2b8b8' },
  { id: 'baile', title: 'Baile real del castillo', emoji: '👑', blurb: 'Candelabros, valses y una entrada inolvidable.', tags: ['elegante', 'romantico', 'magico'], scenes: ['castillo'], color: '#e8c9f0' },
  { id: 'gala', title: 'Gala de alta costura', emoji: '💎', blurb: 'La pasarela más exclusiva. Sorprende a todos.', tags: ['elegante', 'gotico', 'magico'], scenes: ['pasarela', 'castillo'], color: '#f0b6cf' },
]

export const CHALLENGE_BY_ID = Object.fromEntries(CHALLENGES.map((c) => [c.id, c]))

export function isUnlocked(idx: number, stars: Record<string, number>) {
  if (idx < 2) return true
  const prev = CHALLENGES[idx - 1]
  return (stars[prev.id] ?? 0) >= 1
}

export interface ScoreBreakdown {
  total: number      // 0..100
  style: number
  complete: number
  harmony: number
  scene: number
  notes: string[]
}

export function scoreOutfit(o: Outfit, ch: Challenge): ScoreBreakdown {
  const ids = allEquipped(o).filter((id) => { const s = ITEM_BY_ID[id]?.slot; return s !== 'underwear' && s !== 'brief' })
  const notes: string[] = []
  let style = 0
  let misses = 0
  for (const id of ids) {
    const it = ITEM_BY_ID[id]
    if (!it) continue
    let m = 0
    ch.tags.forEach((t, i) => { if (it.tags.includes(t)) m += i === 0 ? 1.5 : 1 })
    if (m === 0) misses++
    style += m
  }
  // estilo: cuántos aciertos (con rendimiento decreciente)
  const styleScore = Math.min(55, Math.round(55 * (1 - Math.exp(-style / 11))))
  // completo
  const e = o.equipped
  const covered = (e.dress?.length ?? 0) > 0 || ((e.top?.length ?? 0) > 0 && (e.bottom?.length ?? 0) > 0)
  let complete = 0
  if (covered) complete += 14
  else notes.push('¡Le falta ropa al look!')
  if ((e.shoes?.length ?? 0) > 0) complete += 6
  else notes.push('Faltan zapatos.')
  const extras = (e.accessories?.length ?? 0) + (e.faceitems?.length ?? 0)
  complete += Math.min(5, Math.round(extras * 2.5))
  if (extras === 0) notes.push('Un accesorio le daría el toque final.')
  // armonía: penaliza prendas fuera de tema
  const harmony = Math.max(0, 15 - misses * 4)
  if (misses >= 2) notes.push('Algunas prendas no van con el tema.')
  const scene = ch.scenes.includes(o.scene) ? 10 : 3
  if (scene < 10) notes.push('Prueba un fondo más acorde.')
  const total = Math.max(5, Math.min(100, Math.round(styleScore + complete + harmony + scene)))
  return { total, style: styleScore, complete, harmony, scene, notes }
}

export function starsFor(score: number) {
  return score >= 85 ? 3 : score >= 65 ? 2 : score >= 40 ? 1 : 0
}

export const JUDGES = [
  { id: 'mimi', name: 'Madame Mimí', emoji: '🐱', color: '#f8c8dc' },
  { id: 'coco', name: 'Coco Conejo', emoji: '🐰', color: '#d9ccf2' },
  { id: 'pingu', name: 'Sr. Pingüino', emoji: '🐧', color: '#c6e2f2' },
]

const PRAISE_HIGH = ['¡Absolutamente divina! ✨', '¡Esto es arte, querida!', '¡Me robaste el corazón!', '¡Icónica! Diez de diez.', '¡Qué elegancia, qué presencia!']
const PRAISE_MID = ['¡Muy linda! Casi perfecta.', 'Me encanta la idea.', 'Bonito, con un toque más sería top.', '¡Vas por buen camino!']
const PRAISE_LOW = ['Mmm… no es lo que esperaba.', 'Le falta algo de tema.', 'Linda, pero no para esta ocasión.', '¡Inténtalo otra vez, tú puedes!']

export function judgeComments(total: number, seed: number) {
  return JUDGES.map((j, i) => {
    const jitter = (((seed * (i + 3) * 9301 + 49297) % 233280) / 233280 - 0.5) * 12
    const s = Math.max(1, Math.min(10, Math.round((total + jitter) / 10)))
    const bank = s >= 8 ? PRAISE_HIGH : s >= 6 ? PRAISE_MID : PRAISE_LOW
    return { ...j, score: s, text: bank[(seed + i * 7) % bank.length] }
  })
}

const RIVAL_NAMES = [
  { name: 'Luna', emoji: '🌙' }, { name: 'Mía', emoji: '🌷' }, { name: 'Valen', emoji: '🍓' },
  { name: 'Sofi', emoji: '🦋' }, { name: 'Cami', emoji: '🍒' }, { name: 'Abril', emoji: '🌼' },
]
export function rivals(chIdx: number, seed: number) {
  const out = []
  for (let i = 0; i < 3; i++) {
    const r = RIVAL_NAMES[(seed + i * 2) % RIVAL_NAMES.length]
    const base = 48 + chIdx * 2.5
    const noise = ((seed * (i + 7) * 7919) % 31)
    out.push({ ...r, score: Math.min(96, Math.round(base + noise)) })
  }
  return out
}
