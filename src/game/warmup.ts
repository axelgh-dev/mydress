// Precarga suave en segundo plano: mientras ella está en el menú, el navegador va
// trayendo las capas del look actual y las miniaturas de las primeras categorías,
// para que al entrar al estudio todo aparezca al instante.
import { ITEMS } from '../data/catalog'
import { RASTER_BANGS, RASTER_HAIR } from '../data/hair'
import { assetUrl, backgroundLoad, BODY, buildLayers } from '../doll/layers'
import type { Outfit } from './state'

const idle = (fn: () => void) =>
  'requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200)

let started = false
export function warmup(outfit: Outfit) {
  if (started) return
  started = true
  const urls: string[] = [BODY.mask, BODY.shade, BODY.detail]
  for (const l of buildLayers(outfit)) {
    if (l.kind === 'img') urls.push(l.src)
    if (l.kind === 'tint') urls.push(l.mask, l.shade)
  }
  // miniaturas en el orden en que suelen abrirse las categorías
  for (const slot of ['top', 'bottom', 'dress', 'jacket', 'shoes', 'underwear', 'brief', 'socks', 'accessories', 'faceitems']) {
    for (const it of ITEMS) if (it.slot === slot) urls.push(assetUrl(it.thumb))
  }
  for (const h of RASTER_HAIR) urls.push(assetUrl(`thumbs/x-hair/${h.id.slice(1)}b-m.webp`), assetUrl(`thumbs/x-hair/${h.id.slice(1)}b-s.webp`), assetUrl(`thumbs/x-hair/${h.id.slice(1)}a-m.webp`), assetUrl(`thumbs/x-hair/${h.id.slice(1)}a-s.webp`))
  for (const b of RASTER_BANGS.slice(1)) urls.push(assetUrl(`thumbs/x-hair/${b.id}-m.webp`), assetUrl(`thumbs/x-hair/${b.id}-s.webp`))
  // de a poquito, para no competir con lo que se ve en pantalla
  let i = 0
  const step = () => {
    const batch: Promise<void>[] = []
    for (const end = Math.min(urls.length, i + 6); i < end; i++) batch.push(backgroundLoad(urls[i]))
    if (i < urls.length) Promise.all(batch).then(() => idle(step))
  }
  // espera a que el service worker controle la página, así todo lo precargado queda guardado para jugar sin internet
  const sw = 'serviceWorker' in navigator ? navigator.serviceWorker : null
  if (!import.meta.env.PROD || !sw || sw.controller) { idle(step); return }
  let go = false
  const start = () => { if (!go) { go = true; idle(step) } }
  sw.addEventListener('controllerchange', start, { once: true })
  setTimeout(start, 8000)
}
