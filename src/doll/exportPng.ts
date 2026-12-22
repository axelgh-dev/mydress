import type { Outfit } from '../game/state'
import { buildLayers, scopeSvg, BODY } from './layers'

const cache = new Map<string, Promise<HTMLImageElement>>()
function loadImg(src: string): Promise<HTMLImageElement> {
  let p = cache.get(src)
  if (!p) {
    p = new Promise((res, rej) => {
      const im = new Image()
      im.crossOrigin = 'anonymous'
      im.onload = () => res(im)
      im.onerror = rej
      im.src = src
    })
    if (!src.startsWith('data:')) cache.set(src, p)
  }
  return p
}

function svgImg(inner: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200" viewBox="0 0 800 1200">${inner}</svg>`
  return loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg))
}

/** Dibuja el look en un canvas 800x1200 (o escalado). */
export async function renderOutfit(o: Outfit, width = 800, scene = true): Promise<HTMLCanvasElement> {
  const W = 800, H = 1200
  const c = document.createElement('canvas')
  c.width = width
  c.height = Math.round((width * H) / W)
  const ctx = c.getContext('2d')!
  ctx.scale(width / W, width / W)
  const layers = buildLayers(o, { scene })
  for (const l of layers) {
    if (l.kind === 'img') {
      const im = await loadImg(l.src).catch(() => null)
      if (!im) continue
      ctx.save()
      if (l.filter) ctx.filter = l.filter
      ctx.drawImage(im, 0, 0, W, H)
      ctx.restore()
    } else if (l.kind === 'tint') {
      const [mask, shade] = await Promise.all([loadImg(l.mask), loadImg(l.shade)]).catch(() => [null, null])
      if (!mask || !shade) continue
      const tmp = document.createElement('canvas')
      tmp.width = W; tmp.height = H
      const t = tmp.getContext('2d')!
      t.drawImage(mask, 0, 0, W, H)
      t.globalCompositeOperation = 'source-in'
      t.fillStyle = l.color
      t.fillRect(0, 0, W, H)
      t.globalCompositeOperation = 'multiply'
      t.drawImage(shade, 0, 0, W, H)
      t.globalCompositeOperation = 'destination-in'
      t.drawImage(mask, 0, 0, W, H)
      ctx.drawImage(tmp, 0, 0)
    } else if (l.kind === 'svg') {
      const im = await svgImg(scopeSvg(l.svg, 'x')).catch(() => null)
      if (im) ctx.drawImage(im, 0, 0, W, H)
    } else {
      const [mask, shade, detail] = await Promise.all([loadImg(BODY.mask), loadImg(BODY.shade), loadImg(BODY.detail)])
      const tmp = document.createElement('canvas')
      tmp.width = W; tmp.height = H
      const t = tmp.getContext('2d')!
      t.drawImage(mask, 0, 0)
      t.globalCompositeOperation = 'source-in'
      t.fillStyle = l.skin
      t.fillRect(0, 0, W, H)
      ctx.drawImage(tmp, 0, 0)
      ctx.drawImage(shade, 0, 0)
      ctx.globalAlpha = 0.7
      ctx.drawImage(detail, 0, 0)
      ctx.globalAlpha = 1
    }
  }
  return c
}

export async function outfitThumb(o: Outfit): Promise<string> {
  const c = await renderOutfit(o, 240)
  return c.toDataURL('image/jpeg', 0.82)
}

export async function downloadOutfit(o: Outfit, name = 'mi-look') {
  const c = await renderOutfit(o, 800)
  // marca de agua
  const ctx = c.getContext('2d')!
  ctx.font = '600 28px Fredoka, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.strokeStyle = 'rgba(180,80,120,0.6)'
  ctx.lineWidth = 4
  ctx.textAlign = 'right'
  ctx.strokeText('El Armario de Rachi ♡', 780, 1180)
  ctx.fillText('El Armario de Rachi ♡', 780, 1180)
  const url = c.toDataURL('image/png')
  const a = document.createElement('a')
  a.href = url
  a.download = `${name}.png`
  a.click()
}
