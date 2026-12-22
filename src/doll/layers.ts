import { ITEM_BY_ID, DRAW_ORDER, BEHIND_DOLL, type SlotId } from '../data/catalog'
import { TINT_BY_ID } from '../data/palettes'
import type { Outfit } from '../game/state'
import * as art from './art'
import { isRasterBangs, isRasterHair } from '../data/hair'

// Caché de fragmentos SVG: el arte solo se regenera cuando cambia lo que dibuja.
function cached<A extends unknown[]>(fn: (...a: A) => string, max = 80) {
  const m = new Map<string, string>()
  return (...a: A) => {
    const k = JSON.stringify(a)
    let v = m.get(k)
    if (v === undefined) {
      v = fn(...a)
      if (m.size > max) m.delete(m.keys().next().value as string)
      m.set(k, v)
    }
    return v
  }
}
const sceneSVG = cached(art.sceneSVG, 20)
const hairBackSVG = cached(art.hairBackSVG)
const hairFrontSVG = cached(art.hairFrontSVG)
const headSVG = cached(art.headSVG)
const faceSVG = cached(art.faceSVG)
const browsSVG = cached(art.browsSVG)
export { sceneSVG, hairBackSVG, hairFrontSVG, headSVG, faceSVG, browsSVG }

export type Layer =
  | { key: string; kind: 'img'; src: string; filter?: string }
  | { key: string; kind: 'tint'; mask: string; shade: string; color: string }
  | { key: string; kind: 'svg'; svg: string }
  | { key: string; kind: 'body'; skin: string }

// tiaras, coronas y pompones van sobre el cabello
const HEADWEAR = new Set(['faceitems/17', 'faceitems/18', 'faceitems/19', 'x-jewel/ear-rings', 'x-jewel/pearls-ears'])

function hairTint(key: string, file: string, color: string): Layer {
  return { key, kind: 'tint', mask: asset(`layers/x-hair/${file}-m.webp`), shade: asset(`layers/x-hair/${file}-s.webp`), color }
}

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`

function itemLayers(o: Outfit, slot: SlotId, part: 'front' | 'back'): Layer[] {
  const ids = o.equipped[slot] ?? []
  const out: Layer[] = []
  for (const id of ids) {
    const it = ITEM_BY_ID[id]
    if (!it) continue
    const src = part === 'front' ? it.src : it.back
    if (!src) continue
    const t = o.tints[id]
    const filter = t && t !== 'orig' ? TINT_BY_ID[t]?.filter : undefined
    out.push({ key: `${part}:${id}`, kind: 'img', src: asset(src), filter })
  }
  return out
}

function decorLayers(o: Outfit, slot: SlotId, behind: boolean): Layer[] {
  return itemLayers(o, slot, 'front').filter((l) => {
    const id = l.key.slice(6)
    return BEHIND_DOLL.has(id) === behind
  })
}

/** Lista ordenada de capas, de atrás hacia adelante. */
export function buildLayers(o: Outfit, opts: { scene?: boolean } = {}): Layer[] {
  const L: Layer[] = []
  if (opts.scene !== false) L.push({ key: `scene:${o.scene}`, kind: 'svg', svg: sceneSVG(o.scene) })
  L.push(...decorLayers(o, 'effects', true), ...decorLayers(o, 'aura', true))
  L.push(...itemLayers(o, 'wings', 'front'), ...itemLayers(o, 'tail', 'front'))
  // partes traseras de prendas (capuchas, colas de vestido, mangas)
  for (const s of ['dress', 'jacket', 'accessories'] as SlotId[]) L.push(...itemLayers(o, s, 'back'))
  const raster = isRasterHair(o.hair.style)
  const brows = browsSVG(o.face, o.hair.color)
  const rn = o.hair.style.slice(1)
  if (raster) L.push(hairTint(`hairback:${o.hair.style}`, `${rn}b`, o.hair.color))
  else L.push({ key: `hairback:${o.hair.style}`, kind: 'svg', svg: hairBackSVG(o.hair) })
  L.push({ key: 'body', kind: 'body', skin: o.skin })
  L.push({ key: 'head', kind: 'svg', svg: headSVG(o.skin) + faceSVG(o.face, o.skin, o.hair.color) })
  const headwear = (l: Layer) => HEADWEAR.has(l.key.slice(6))
  for (const s of DRAW_ORDER) L.push(...itemLayers(o, s, 'front').filter((l) => !headwear(l)))
  // orejas laterales van debajo del flequillo
  const ears = o.equipped.ears?.[0]
  const topEars = ears && ['bodyparts/25', 'bodyparts/26', 'bodyparts/27'].includes(ears)
  if (!topEars) L.push(...itemLayers(o, 'ears', 'front'))
  if (raster) {
    L.push(hairTint(`haircap:${o.hair.style}`, `${rn}a`, o.hair.color))
    const bn = o.hair.bangs.slice(1)
    L.push({ key: 'brows', kind: 'svg', svg: brows })
    if (isRasterBangs(o.hair.bangs) && bn !== '0') {
      L.push(hairTint(`hairfront:${o.hair.bangs}`, `f${bn}`, o.hair.color))
      L.push({ key: 'browsthrough', kind: 'svg', svg: `<g opacity="0.35">${brows}</g>` })
    }
  } else {
    // cejas debajo del flequillo, y un reflejo tenue por encima (se asoman a través del cabello)
    L.push({ key: `hairfront:${o.hair.style}:${o.hair.bangs}`, kind: 'svg', svg: brows + hairFrontSVG(o.hair) + `<g opacity="0.35">${brows}</g>` })
  }
  if (topEars) L.push(...itemLayers(o, 'ears', 'front'))
  L.push(...itemLayers(o, 'horns', 'front'))
  L.push(...itemLayers(o, 'faceitems', 'front').filter(headwear))
  L.push(...decorLayers(o, 'aura', false), ...decorLayers(o, 'effects', false))
  return L
}

let uidCounter = 0
const scopeCache = new Map<string, string>()
/** Prefija ids internos del SVG para que varias muñecas en pantalla no choquen. */
export function scopeSvg(svg: string, prefix?: string): string {
  const p = prefix ?? `u${++uidCounter}`
  if (!svg.includes('id="')) return svg
  const ck = p + '|' + svg
  const hit = scopeCache.get(ck)
  if (hit) return hit
  const out = svg.replace(/id="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`)
  if (scopeCache.size > 300) scopeCache.clear()
  scopeCache.set(ck, out)
  return out
}

/** Precarga una imagen (al tocar una prenda, antes de soltar el dedo). */
const preloaded = new Set<string>()
export function preload(src: string) {
  if (preloaded.has(src)) return
  preloaded.add(src)
  const im = new Image()
  im.decoding = 'async'
  im.src = src
}
export const assetUrl = asset

export const BODY = {
  mask: asset('body/mask.png'),
  shade: asset('body/shade.png'),
  detail: asset('body/detail.png'),
}
