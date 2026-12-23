// Eventos de temporada: se encienden y apagan solos según la fecha.
export interface SeasonEvent {
  id: string
  name: string
  emoji: string
  /** [mes, día] inclusive; puede cruzar el año (p. ej. 20 dic → 6 ene) */
  from: [number, number]
  to: [number, number]
  /** fondo especial que solo se ofrece durante el evento */
  scene: string
  /** clienta especial de la boutique */
  client: string
  /** multiplica el regalo diario */
  giftBonus: number
}

export const EVENTS: SeasonEvent[] = [
  { id: 'navidad', name: 'Navidad', emoji: '🎄', from: [12, 20], to: [1, 6], scene: 'navidad', client: 'noelia', giftBonus: 2 },
]

const key = (m: number, d: number) => m * 100 + d

export function activeEvent(now = new Date()): SeasonEvent | null {
  const k = key(now.getMonth() + 1, now.getDate())
  for (const e of EVENTS) {
    const a = key(...e.from), b = key(...e.to)
    if (a <= b ? k >= a && k <= b : k >= a || k <= b) return e
  }
  return null
}

/** Saludo especial de fechas señaladas (o null). */
export function holidayGreeting(now = new Date()): string | null {
  const m = now.getMonth() + 1, d = now.getDate()
  if (m === 12 && (d === 24 || d === 25)) return '¡Feliz Navidad, {n}!'
  if ((m === 12 && d === 31) || (m === 1 && d === 1)) return '¡Feliz Año Nuevo, {n}!'
  return null
}
