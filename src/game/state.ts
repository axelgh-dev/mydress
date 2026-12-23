import type { SlotId } from '../data/catalog'
import { ITEMS, ITEM_BY_ID, MULTI_SLOTS, MAX_MULTI } from '../data/catalog'
import type { FaceLook, HairLook } from '../doll/art'

export const PLAYER_NAME = 'Rachi'
export const GAME_TITLE = 'El Armario de Rachi'

export interface Outfit {
  skin: string
  hair: HairLook
  face: FaceLook
  scene: string
  equipped: Partial<Record<SlotId, string[]>>
  tints: Record<string, string>
}

export interface SavedLook {
  id: string
  name: string
  date: number
  outfit: Outfit
  thumb: string
  score?: number
  challenge?: string
}

export interface Progress {
  coins: number
  xp: number
  owned: string[]
  stars: Record<string, number>
  best: Record<string, number>
  looks: SavedLook[]
  lastDaily: string
  streak: number
  sound: boolean
  music: boolean
  outfit: Outfit
  seenIntro: boolean
  /** boutique: clientas atendidas, cuántas quedaron encantadas y su mejor calificación */
  boutique: {
    served: number; excellent: number; best: Record<string, number>
    /** visitas por clienta y foto de su mejor look (para el libro de clientas) */
    visits: Record<string, number>; thumbs: Record<string, string>
  }
  /** ya abrió la carta secreta */
  letterRead: boolean
}

export const DEFAULT_OUTFIT: Outfit = {
  skin: '#f6d3bf',
  hair: { style: 'ondas', color: '#6b3e2e', bangs: 'recto' },
  face: { eyes: 'redondos', eyeColor: '#5a8f6a', brows: 'suave', mouth: 'sonrisa', lipColor: '#e07a8a', blush: 0.8, lashes: true },
  scene: 'cuarto',
  equipped: {
    underwear: ['underwear/3'],
    brief: ['bottom/2'],
    top: ['top/1'],
    bottom: ['bottom/13'],
    shoes: ['shoes/2'],
    socks: ['socks/3'],
    faceitems: ['faceitems/1'],
  },
  tints: {},
}

const STORAGE_KEY = 'armario-rachi-v1'

export function initialProgress(): Progress {
  return {
    coins: 300,
    xp: 0,
    owned: ITEMS.filter((i) => i.price === 0).map((i) => i.id),
    stars: {},
    best: {},
    looks: [],
    lastDaily: '',
    streak: 0,
    sound: true,
    music: false,
    outfit: structuredClone(DEFAULT_OUTFIT),
    seenIntro: false,
    boutique: { served: 0, excellent: 0, best: {}, visits: {}, thumbs: {} },
    letterRead: false,
  }
}

/** Completa y repara un progreso guardado (de localStorage o de una copia de seguridad). */
export function progressFrom(data: Partial<Progress>): Progress {
  const base = initialProgress()
  const merged: Progress = { ...base, ...data }
  // las prendas gratis nuevas siempre se poseen
  merged.owned = Array.from(new Set([...base.owned, ...(Array.isArray(data.owned) ? data.owned : [])]))
  merged.outfit = sanitizeOutfit(merged.outfit)
  merged.boutique = { ...base.boutique, ...(data.boutique ?? {}) }
  if (typeof merged.coins !== 'number' || !isFinite(merged.coins)) merged.coins = base.coins
  if (!Array.isArray(merged.looks)) merged.looks = []
  return merged
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialProgress()
    return progressFrom(JSON.parse(raw) as Partial<Progress>)
  } catch {
    return initialProgress()
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p))
  } catch {
    // almacenamiento lleno: se descartan los looks más viejos
    try {
      const slim = { ...p, looks: p.looks.slice(0, Math.max(0, p.looks.length - 4)) }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slim))
    } catch { /* nada que hacer */ }
  }
}

export function sanitizeOutfit(o: Outfit | undefined): Outfit {
  const base = structuredClone(DEFAULT_OUTFIT)
  if (!o) return base
  const eq: Outfit['equipped'] = {}
  for (const [slot, ids] of Object.entries(o.equipped ?? {})) {
    const valid = (ids ?? []).filter((id) => ITEM_BY_ID[id])
    if (valid.length) eq[slot as SlotId] = valid
  }
  if (!eq.underwear?.length) eq.underwear = ['underwear/3']
  if (!eq.brief?.length) eq.brief = ['bottom/2']
  return {
    ...base,
    ...o,
    hair: { ...base.hair, ...o.hair },
    face: { ...base.face, ...o.face },
    equipped: eq,
    tints: o.tints ?? {},
  }
}

// ---------- vestir ----------
export function isEquipped(o: Outfit, id: string) {
  const it = ITEM_BY_ID[id]
  return !!it && (o.equipped[it.slot] ?? []).includes(id)
}

export function toggleItem(o: Outfit, id: string): Outfit {
  const it = ITEM_BY_ID[id]
  if (!it) return o
  const eq = { ...o.equipped }
  const cur = eq[it.slot] ?? []
  if (cur.includes(id)) {
    if (it.slot === 'underwear' || it.slot === 'brief') return o // siempre hay ropa interior
    eq[it.slot] = cur.filter((x) => x !== id)
  } else if (MULTI_SLOTS.includes(it.slot)) {
    const max = MAX_MULTI[it.slot] ?? 4
    eq[it.slot] = [...cur, id].slice(-max)
  } else {
    eq[it.slot] = [id]
    // vestido reemplaza top + falda y viceversa
    if (it.slot === 'dress') { eq.top = []; eq.bottom = [] }
    if (it.slot === 'top' || it.slot === 'bottom') eq.dress = []
  }
  return { ...o, equipped: eq }
}

export function clearSlot(o: Outfit, slot: SlotId): Outfit {
  if (slot === 'underwear' || slot === 'brief') return o
  return { ...o, equipped: { ...o.equipped, [slot]: [] } }
}

export function allEquipped(o: Outfit): string[] {
  return Object.values(o.equipped).flat().filter(Boolean) as string[]
}

// ---------- nivel ----------
export function levelFromXp(xp: number) {
  let lvl = 1
  let need = 120
  let rest = xp
  while (rest >= need) { rest -= need; lvl++; need = Math.round(need * 1.25) }
  return { level: lvl, into: rest, need }
}

export function todayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}
