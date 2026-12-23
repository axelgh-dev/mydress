// Arte vectorial del muñeco (cabello y rostro) en el espacio 800x1200 de las capas.
// Devuelve fragmentos SVG como texto para poder usarlos en React y al exportar a PNG.
// Sin imports: también se ejecuta con Node (scripts/preview) para revisar el arte.

export interface FaceLook {
  eyes: string
  eyeColor: string
  brows: string
  mouth: string
  lipColor: string
  blush: number // 0..1
  lashes: boolean
}

export interface HairLook {
  style: string
  color: string
  bangs: string
}

// ---------- color ----------
function clamp(n: number) { return Math.max(0, Math.min(255, Math.round(n))) }
export function shade(hex: string, amt: number): string {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  if (amt < 0) { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt }
  else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt }
  return '#' + [r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('')
}

// ---------- cabello ----------
export const HAIR_STYLES: { id: string; name: string }[] = [
  { id: 'ondas', name: 'Ondas largas' },
  { id: 'lisa', name: 'Lacio de princesa' },
  { id: 'bob', name: 'Bob' },
  { id: 'coletas', name: 'Dos coletas' },
  { id: 'cola', name: 'Cola alta' },
  { id: 'chongo', name: 'Moño de bailarina' },
  { id: 'chonguitos', name: 'Chonguitos' },
  { id: 'trenza', name: 'Trenza lateral' },
  { id: 'rizos', name: 'Rizos de nube' },
  { id: 'pixie', name: 'Pixie' },
]

export const BANGS: { id: string; name: string }[] = [
  { id: 'recto', name: 'Flequillo recto' },
  { id: 'lado', name: 'De lado' },
  { id: 'medio', name: 'Partido al medio' },
  { id: 'cortina', name: 'Cortina' },
]

const MIRROR = 'transform="translate(800 0) scale(-1 1)"'

function hairPaint(color: string) {
  return {
    fill: color,
    // contorno casi negro y grueso, como el trazo de la ropa
    line: shade(color, -0.74),
    strand: shade(color, -0.5),
    dark: shade(color, -0.22),
    light: shade(color, 0.35),
  }
}

function p(d: string, fill: string, stroke: string, sw = 1.6, extra = '') {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${extra}/>`
}
function strand(d: string, color: string, w = 1.1, op = 0.55) {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`
}

// Forma trasera según el peinado (va detrás del cuerpo)
function backShape(style: string): string[] {
  switch (style) {
    case 'ondas':
      return ['M340 258 C318 318 322 380 310 440 C300 490 322 520 306 570 C296 610 312 640 332 652 C346 640 356 652 372 660 C388 650 400 662 414 656 C430 664 444 650 458 658 C480 650 500 624 492 580 C480 530 500 490 490 440 C478 380 482 318 460 258 C446 220 354 220 340 258 Z']
    case 'lisa':
      return ['M340 258 C322 330 318 450 312 600 L312 680 L488 680 L488 600 C482 450 478 330 460 258 C446 220 354 220 340 258 Z']
    case 'bob':
      return ['M338 258 C324 296 322 330 330 356 C346 364 366 360 380 356 L420 356 C434 360 454 364 470 356 C478 330 476 296 462 258 C446 220 354 220 338 258 Z']
    case 'coletas':
      return [
        'M342 258 C330 300 334 330 344 348 L456 348 C466 330 470 300 458 258 C446 222 354 222 342 258 Z',
        'M350 244 C316 246 296 296 300 372 C304 440 286 500 300 572 C306 590 318 586 318 572 C322 520 342 470 342 400 C342 330 352 292 366 262 Z',
        `M350 244 C316 246 296 296 300 372 C304 440 286 500 300 572 C306 590 318 586 318 572 C322 520 342 470 342 400 C342 330 352 292 366 262 Z|m`,
      ]
    case 'cola':
      return [
        'M342 258 C330 300 334 330 346 346 L454 346 C466 330 470 300 458 258 C446 222 354 222 342 258 Z',
        'M440 226 C486 214 506 262 496 330 C488 390 500 450 486 520 C480 548 468 552 470 520 C474 460 456 400 462 340 C466 290 452 262 430 246 Z',
      ]
    case 'chongo':
      return [
        'M342 258 C330 300 334 330 346 346 L454 346 C466 330 470 300 458 258 C446 222 354 222 342 258 Z',
        'M400 176 C428 176 440 196 436 214 C432 230 414 236 400 236 C386 236 368 230 364 214 C360 196 372 176 400 176 Z',
      ]
    case 'chonguitos':
      return [
        'M342 258 C330 300 334 330 346 346 L454 346 C466 330 470 300 458 258 C446 222 354 222 342 258 Z',
        'M360 192 C380 190 390 206 388 222 C386 238 370 242 358 240 C344 236 338 222 342 208 C345 198 352 193 360 192 Z',
        'M360 192 C380 190 390 206 388 222 C386 238 370 242 358 240 C344 236 338 222 342 208 C345 198 352 193 360 192 Z|m',
      ]
    case 'trenza':
      return ['M342 258 C330 300 334 340 346 364 L454 364 C466 340 470 300 458 258 C446 222 354 222 342 258 Z']
    case 'rizos':
      return ['M330 250 C300 270 304 310 296 340 C280 370 300 400 290 430 C282 466 310 490 326 498 C344 510 368 500 384 506 C400 512 420 504 434 508 C456 512 476 500 488 488 C508 470 506 440 504 420 C500 390 522 366 504 336 C496 300 500 268 470 250 C446 214 354 214 330 250 Z']
    case 'pixie':
    default:
      return ['M344 262 C336 296 340 322 352 336 L448 336 C460 322 464 296 456 262 C444 228 356 228 344 262 Z']
  }
}

// Mechones frontales según el peinado (encima de la cara y el cuerpo)
function frontLocks(style: string): string[] {
  switch (style) {
    case 'ondas':
      return [
        'M344 296 C336 330 346 352 338 384 C330 414 344 440 334 470 C350 452 360 430 356 400 C352 370 364 344 356 312 Z',
        'M344 296 C336 330 346 352 338 384 C330 414 344 440 334 470 C350 452 360 430 356 400 C352 370 364 344 356 312 Z|m',
      ]
    case 'lisa':
      return [
        'M342 292 L340 420 C340 440 344 452 350 460 L358 420 L356 300 Z',
        'M342 292 L340 420 C340 440 344 452 350 460 L358 420 L356 300 Z|m',
      ]
    case 'bob':
      return [
        'M342 290 C334 318 334 342 340 360 C348 362 356 356 360 350 C356 330 356 310 354 296 Z',
        'M342 290 C334 318 334 342 340 360 C348 362 356 356 360 350 C356 330 356 310 354 296 Z|m',
      ]
    case 'trenza':
      return ['M450 290 C462 310 466 330 462 350 L474 360 C480 380 476 396 470 404 C484 414 486 436 476 446 C490 458 490 480 478 490 C490 502 488 524 476 532 L470 548 C464 552 458 548 460 540 C452 528 454 508 464 496 C452 484 452 462 464 452 C452 440 452 418 464 408 C454 394 454 372 462 360 C456 340 448 318 440 300 Z']
    case 'rizos':
      return [
        'M344 290 C330 312 340 330 332 350 C324 372 342 386 336 408 C350 396 356 380 352 360 C362 340 356 316 356 300 Z',
        'M344 290 C330 312 340 330 332 350 C324 372 342 386 336 408 C350 396 356 380 352 360 C362 340 356 316 356 300 Z|m',
      ]
    case 'pixie':
      return []
    default:
      return [
        'M344 292 C340 312 342 332 348 346 C352 334 354 316 354 298 Z',
        'M344 292 C340 312 342 332 348 346 C352 334 354 316 354 298 Z|m',
      ]
  }
}

function bangsPath(bangs: string, ySide: number): string {
  const outer = `M341 ${ySide} C333 256 355 210 400 210 C445 210 467 256 459 ${ySide}`
  let inner = ''
  switch (bangs) {
    case 'recto':
      inner = `L451 ${ySide} C451 296 450 284 447 274 Q437 278 429 272 Q419 278 409 272 Q400 278 391 272 Q381 278 371 272 Q362 278 353 274 C350 284 349 296 349 ${ySide} Z`
      break
    case 'lado':
      inner = `L451 ${ySide} C451 292 449 276 443 262 C440 272 432 276 424 276 C428 270 428 262 426 256 C414 270 396 276 376 278 C366 282 358 290 353 300 C350 306 349 312 349 ${ySide} Z`
      break
    case 'cortina':
      inner = `L451 ${ySide} C451 296 449 282 444 272 C436 262 422 250 406 244 C404 252 402 258 400 262 C398 258 396 252 394 244 C378 250 364 262 356 272 C351 282 349 296 349 ${ySide} Z`
      break
    case 'medio':
    default:
      inner = `L451 ${ySide} C450 290 446 268 434 252 C422 240 410 234 400 232 C390 234 378 240 366 252 C354 268 350 290 349 ${ySide} Z`
  }
  return outer + ' ' + inner
}

function shapes(list: string[], c: ReturnType<typeof hairPaint>) {
  return list
    .map((d) => {
      const m = d.endsWith('|m')
      const path = p(m ? d.slice(0, -2) : d, c.fill, c.line, 2.6)
      return m ? `<g ${MIRROR}>${path}</g>` : path
    })
    .join('')
}

export function hairBackSVG(h: HairLook): string {
  const c = hairPaint(h.color)
  let out = shapes(backShape(h.style), c)
  // sombra interna detrás de la cabeza
  out += `<ellipse cx="400" cy="288" rx="44" ry="50" fill="${c.dark}" opacity="0.55"/>`
  // mechones decorativos
  if (h.style === 'ondas') {
    out += strand('M330 300 C320 380 330 460 318 560', c.strand, 1.4, 0.75) + strand('M470 300 C480 380 470 460 482 560', c.strand, 1.4, 0.75)
  } else if (h.style === 'lisa') {
    out += strand('M326 330 L320 660', c.strand, 1.4, 0.75) + strand('M474 330 L480 660', c.strand, 1.4, 0.75)
  } else if (h.style === 'cola') {
    out += strand('M462 250 C490 300 476 380 480 500', c.strand, 1.4, 0.75) + strand('M470 300 C474 360 468 420 476 480', c.strand, 1.4, 0.7)
  } else if (h.style === 'coletas') {
    out += strand('M326 300 C312 380 314 460 306 550', c.strand, 1.4, 0.75) + `<g ${MIRROR}>${strand('M326 300 C312 380 314 460 306 550', c.strand, 1.4, 0.75)}</g>`
  } else if (h.style === 'rizos') {
    for (const [x, y] of [[312, 360], [304, 430], [328, 480], [488, 360], [496, 430], [472, 480], [400, 490], [356, 496], [444, 496]]) {
      out += `<path d="M${x - 10} ${y} q10 -12 20 0" fill="none" stroke="${c.strand}" stroke-width="1.5" opacity="0.8"/>`
    }
  }
  return out
}

export function hairFrontSVG(h: HairLook): string {
  const c = hairPaint(h.color)
  let out = ''
  const ySide = h.style === 'pixie' ? 300 : h.style === 'bob' ? 330 : 318
  out += shapes(frontLocks(h.style), c)
  out += p(bangsPath(h.style === 'pixie' && h.bangs === 'recto' ? 'lado' : h.bangs, ySide), c.fill, c.line, 2.6)
  // brillo de corona, suave (el arte de la ropa casi no usa brillos)
  out += `<path d="M366 236 Q400 222 434 236" fill="none" stroke="${c.light}" stroke-width="4" stroke-linecap="round" opacity="0.28"/>`
  // líneas de mechón
  out += strand('M400 213 C392 236 382 252 370 264', c.strand, 1.5, 0.8) + strand('M410 215 C420 236 430 250 441 260', c.strand, 1.5, 0.8)
  out += strand('M392 214 C380 228 366 240 358 256', c.strand, 1.2, 0.6) + strand('M418 216 C432 228 440 240 445 252', c.strand, 1.2, 0.6)
  if (h.style === 'coletas') {
    out += `<circle cx="352" cy="246" r="6" fill="#f48fb1" stroke="${shade('#f48fb1', -0.4)}" stroke-width="1.2"/>`
    out += `<circle cx="448" cy="246" r="6" fill="#f48fb1" stroke="${shade('#f48fb1', -0.4)}" stroke-width="1.2"/>`
  }
  if (h.style === 'cola') {
    out += `<path d="M436 232 q8 -4 12 4 q-6 6 -12 -4z" fill="#f48fb1" stroke="${shade('#f48fb1', -0.4)}" stroke-width="1"/>`
  }
  if (h.style === 'trenza') {
    out += `<path d="M462 540 q8 2 10 10 q-10 2 -14 -6z" fill="#f48fb1" stroke="${shade('#f48fb1', -0.4)}" stroke-width="1"/>`
    out += strand('M464 372 l10 10 M464 418 l10 10 M466 462 l10 10 M466 506 l10 10', c.strand, 1.5, 0.8)
  }
  if (h.style === 'rizos') {
    out += `<path d="M352 250 q-14 6 -10 22 M448 250 q14 6 10 22" fill="none" stroke="${c.strand}" stroke-width="1.5" opacity="0.8"/>`
  }
  return out
}

// ---------- rostro ----------
export const EYE_STYLES = [
  { id: 'redondos', name: 'Redondos' },
  { id: 'almendra', name: 'Almendrados' },
  { id: 'brillo', name: 'Estrellitas' },
  { id: 'sonador', name: 'Soñadores' },
  { id: 'felices', name: 'Felices' },
  { id: 'guino', name: 'Guiño' },
]
export const BROW_STYLES = [
  { id: 'suave', name: 'Suaves' },
  { id: 'arco', name: 'Arqueadas' },
  { id: 'recta', name: 'Rectas' },
  { id: 'preocupada', name: 'Dulces' },
]
export const MOUTH_STYLES = [
  { id: 'sonrisa', name: 'Sonrisa' },
  { id: 'abierta', name: 'Alegre' },
  { id: 'gatita', name: 'Gatita' },
  { id: 'labios', name: 'Labios' },
  { id: 'beso', name: 'Besito' },
  { id: 'serena', name: 'Serena' },
]

const EYE_Y = 292
const EYE_X = 23 // distancia del centro
const INK = '#3b2630'

function eyeOpen(look: FaceLook, kind: string, id: string): string {
  const ry = kind === 'almendra' ? 5.6 : kind === 'sonador' ? 6.2 : 7.4
  const rx = 9.4
  const iris = look.eyeColor
  const irisDark = shade(iris, -0.45)
  const irisLight = shade(iris, 0.45)
  const cy = kind === 'sonador' ? 1.2 : 0
  let s = `<defs><clipPath id="${id}c"><ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${irisDark}"/><stop offset="0.55" stop-color="${iris}"/><stop offset="1" stop-color="${irisLight}"/></linearGradient></defs>`
  s += `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fffdfb"/>`
  s += `<g clip-path="url(#${id}c)">`
  s += `<ellipse cx="-0.6" cy="${0.6 + cy}" rx="6.3" ry="7" fill="url(#${id}g)" stroke="${irisDark}" stroke-width="0.7"/>`
  s += `<ellipse cx="-0.6" cy="${1 + cy}" rx="2.8" ry="3.3" fill="${shade(iris, -0.75)}"/>`
  if (kind === 'brillo') {
    s += `<path d="M-3 -3.2 l0.9 2 2 0.9 -2 0.9 -0.9 2 -0.9 -2 -2 -0.9 2 -0.9z" fill="#fff"/>`
    s += `<circle cx="2.4" cy="3" r="1.2" fill="#fff"/><circle cx="-4" cy="3.6" r="0.6" fill="#fff" opacity="0.8"/>`
  } else {
    s += `<circle cx="-2.8" cy="${-2.2 + cy}" r="1.9" fill="#fff"/><circle cx="2.2" cy="${2.6 + cy}" r="0.9" fill="#fff" opacity="0.9"/>`
  }
  s += `<path d="M-10 ${-ry + cy} Q0 ${-ry - 1 + cy} 10 ${-ry + cy} L10 ${-ry + 3 + cy} Q0 ${-ry + 1.6 + cy} -10 ${-ry + 3 + cy}z" fill="#000" opacity="0.12"/>`
  s += `</g>`
  // párpado / pestañas superiores
  const lidY = -ry + cy
  if (kind === 'sonador') {
    s += `<path d="M-10.5 ${cy - 1} Q-2 ${lidY - 2.6} 10.5 ${cy - 2.5}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
    s += `<path d="M-9 ${cy - 1} Q0 ${lidY + 1} 9 ${cy - 2}" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.4"/>`
  } else {
    s += `<path d="M-10.6 ${cy + 0.5} Q-5 ${lidY - 3.4} 5 ${lidY - 1.4} Q9.5 ${lidY} 11.5 ${cy - 2.5}" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>`
  }
  if (look.lashes) {
    s += `<path d="M9.6 ${cy - 3.5} l4.6 -3.4 M7.4 ${lidY + 0.2} l4 -4 M4.4 ${lidY - 1.2} l2.6 -3.8" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>`
    if (kind === 'almendra') s += `<path d="M10.5 ${cy - 2} l5.5 -3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`
  }
  s += `<path d="M-7 ${ry + cy - 0.8} Q0 ${ry + cy + 1.6} 7.5 ${ry + cy - 1.4}" fill="none" stroke="${INK}" stroke-width="0.8" opacity="0.45" stroke-linecap="round"/>`
  return s
}

function eyeClosed(look: FaceLook): string {
  let s = `<path d="M-9 1 Q0 -6.5 9.5 0.5" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>`
  if (look.lashes) s += `<path d="M9 0 l4 -1.6 M6.5 -2.5 l3 -3" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`
  return s
}

function eye(look: FaceLook, side: 'l' | 'r'): string {
  let kind = look.eyes
  if (kind === 'guino' && side === 'l') kind = 'felices'
  if (kind === 'guino') kind = 'redondos'
  const body = kind === 'felices' ? eyeClosed(look) : eyeOpen(look, kind, `eye${side}${kind}`)
  const x = side === 'r' ? 400 + EYE_X : 400 - EYE_X
  const flip = side === 'l' ? ' scale(-1 1)' : ''
  return `<g transform="translate(${x} ${EYE_Y})${flip}">${body}</g>`
}

function brows(look: FaceLook, hair: string): string {
  const col = shade(hair, -0.3)
  const d: Record<string, string> = {
    suave: 'M-8 1 Q0 -2.6 10 0',
    arco: 'M-8 2 Q2 -4.5 10.5 1.5',
    recta: 'M-8 0 L10 -0.5',
    preocupada: 'M-8 -1.5 Q1 -1 10 2',
  }
  const path = d[look.brows] ?? d.suave
  const one = (x: number, flip: string) =>
    `<path transform="translate(${x} ${EYE_Y - 13})${flip}" d="${path}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" opacity="0.92"/>`
  return one(400 + EYE_X, '') + one(400 - EYE_X, ' scale(-1 1)')
}

function mouth(look: FaceLook): string {
  const lip = look.lipColor
  const lipDark = shade(lip, -0.4)
  const t = 'transform="translate(400 324)"'
  switch (look.mouth) {
    case 'abierta':
      return `<g ${t}><path d="M-6.5 -1.2 Q0 -0.2 6.5 -1.2 Q4 7 0 7.2 Q-4 7 -6.5 -1.2z" fill="#9c3b4f" stroke="${lipDark}" stroke-width="1"/><path d="M-3.4 4.4 Q0 2.6 3.4 4.4 Q2 6.6 0 6.6 Q-2 6.6 -3.4 4.4z" fill="#f0838f"/><path d="M-5.5 -0.8 L5.5 -0.8 L5 0.8 L-5 0.8z" fill="#fff" opacity="0.9"/></g>`
    case 'gatita':
      return `<g ${t}><path d="M-6 -0.5 Q-3 3.2 0 0 Q3 3.2 6 -0.5" fill="none" stroke="${lipDark}" stroke-width="1.5" stroke-linecap="round"/></g>`
    case 'labios':
      return `<g ${t}><path d="M-7 0 Q-3.5 -3.6 0 -1.6 Q3.5 -3.6 7 0 Q3.5 5.4 0 5.4 Q-3.5 5.4 -7 0z" fill="${lip}" stroke="${lipDark}" stroke-width="0.9"/><path d="M-6.4 0.1 Q0 1.4 6.4 0.1" fill="none" stroke="${lipDark}" stroke-width="0.9"/><path d="M-2 2.8 Q0 2.2 2 2.8" stroke="#fff" stroke-width="0.9" opacity="0.6" fill="none" stroke-linecap="round"/></g>`
    case 'beso':
      return `<g ${t}><ellipse cx="0" cy="1" rx="3.2" ry="3.4" fill="${lip}" stroke="${lipDark}" stroke-width="0.9"/><path d="M-1.6 1 Q0 0.2 1.6 1" stroke="${lipDark}" stroke-width="0.8" fill="none"/></g>`
    case 'serena':
      return `<g ${t}><path d="M-4.5 0.5 Q0 1.8 4.5 0.5" fill="none" stroke="${lipDark}" stroke-width="1.4" stroke-linecap="round"/><path d="M-3 2.6 Q0 3.6 3 2.6" fill="none" stroke="${lip}" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/></g>`
    case 'sonrisa':
    default:
      return `<g ${t}><path d="M-6.5 -0.8 Q0 5.2 6.5 -0.8" fill="none" stroke="${lipDark}" stroke-width="1.6" stroke-linecap="round"/><path d="M-3 3.2 Q0 4.4 3 3.2" fill="none" stroke="${lip}" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/></g>`
  }
}

export function headSVG(skin: string): string {
  const line = shade(skin, -0.38)
  let s = ''
  // cuello (une la cabeza con el cuerpo)
  s += `<path d="M380 318 L379.5 341 L420.5 341 L420 318 Z" fill="${skin}"/>`
  s += `<path d="M380 326 L379.5 341 M420 326 L420.5 341" stroke="${line}" stroke-width="1.3" opacity="0.55"/>`
  s += `<path d="M382 334 Q400 350 418 334 L418 345 Q400 354 382 345z" fill="${shade(skin, -0.18)}" opacity="0.35"/>`
  // orejitas
  s += `<ellipse cx="351" cy="298" rx="5.5" ry="10" fill="${skin}" stroke="${line}" stroke-width="1.3"/>`
  s += `<ellipse cx="449" cy="298" rx="5.5" ry="10" fill="${skin}" stroke="${line}" stroke-width="1.3"/>`
  // rostro
  s += `<path d="M353 268 C352 302 358 320 373 333 C384 342 392 345.5 400 345.5 C408 345.5 416 342 427 333 C442 320 448 302 447 268 C446 240 427 226 400 226 C373 226 354 240 353 268 Z" fill="${skin}" stroke="${line}" stroke-width="1.5"/>`
  return s
}

export function faceSVG(look: FaceLook, skin: string, hairColor: string): string {
  const skinDark = shade(skin, -0.28)
  let s = ''
  // rubor
  if (look.blush > 0) {
    s += `<ellipse cx="${400 - 27}" cy="308" rx="8" ry="4" fill="#ff7b93" opacity="${0.42 * look.blush}"/>`
    s += `<ellipse cx="${400 + 27}" cy="308" rx="8" ry="4" fill="#ff7b93" opacity="${0.42 * look.blush}"/>`
  }
  s += eye(look, 'l') + eye(look, 'r')
  // nariz
  s += `<path d="M401 303 Q403.5 309 399.5 311" fill="none" stroke="${skinDark}" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>`
  s += mouth(look)
  // las cejas se dibujan aparte (encima del flequillo)
  void hairColor
  return s
}

export function browsSVG(look: FaceLook, hairColor: string): string {
  return brows(look, hairColor)
}

// ---------- fondos ----------
export const SCENES = [
  { id: 'cuarto', name: 'Mi cuartito' },
  { id: 'jardin', name: 'Jardín de flores' },
  { id: 'pasarela', name: 'Pasarela' },
  { id: 'cafe', name: 'Cafecito' },
  { id: 'playa', name: 'Atardecer en la playa' },
  { id: 'noche', name: 'Noche estrellada' },
  { id: 'bosque', name: 'Bosque encantado' },
  { id: 'castillo', name: 'Salón del castillo' },
  { id: 'nieve', name: 'Invierno cozy' },
  { id: 'liso', name: 'Rosa pastel' },
  { id: 'navidad', name: 'Navidad cozy' },
]
/** fondos de temporada: solo se ofrecen durante su evento */
export const SEASONAL_SCENES = new Set(['navidad'])

function rand(seed: number) {
  let x = seed
  return () => {
    x = (x * 16807) % 2147483647
    return (x - 1) / 2147483646
  }
}

export function sceneSVG(id: string): string {
  const r = rand(id.length * 7919 + id.charCodeAt(0) * 31)
  let s = ''
  const grad = (gid: string, stops: string[], vertical = true) =>
    `<linearGradient id="${gid}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops
      .map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`)
      .join('')}</linearGradient>`
  switch (id) {
    case 'cuarto': {
      s += `<defs>${grad('w', ['#fde4ec', '#f9d0dd'])}${grad('f', ['#e8b8a0', '#d39c84'])}</defs>`
      s += `<rect width="800" height="1200" fill="url(#w)"/>`
      // papel tapiz de lunares
      for (let y = 40; y < 860; y += 60) for (let x = (y / 60) % 2 ? 30 : 60; x < 800; x += 60) s += `<circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity="0.55"/>`
      // ventana
      s += `<rect x="70" y="170" width="190" height="250" rx="95" fill="#bfe3f5" stroke="#fff" stroke-width="12"/>`
      s += `<path d="M165 170 V420 M70 300 H260" stroke="#fff" stroke-width="8"/>`
      s += `<circle cx="120" cy="240" r="18" fill="#fff" opacity="0.8"/><circle cx="140" cy="236" r="22" fill="#fff" opacity="0.8"/>`
      s += `<path d="M50 160 Q90 300 60 450 L40 450 L40 160z" fill="#f7a8c0"/><path d="M280 160 Q240 300 270 450 L290 450 L290 160z" fill="#f7a8c0"/>`
      // repisa con plantas
      s += `<rect x="560" y="300" width="190" height="12" rx="6" fill="#c98f74"/>`
      s += `<rect x="580" y="262" width="34" height="38" rx="6" fill="#fff"/><path d="M597 262 q-20 -30 0 -50 q20 20 0 50" fill="#9ccc9c"/>`
      s += `<rect x="640" y="252" width="22" height="48" rx="3" fill="#b39ddb"/><rect x="664" y="258" width="18" height="42" rx="3" fill="#90caf9"/><rect x="684" y="248" width="20" height="52" rx="3" fill="#ffcc80"/>`
      // guirnalda de luces
      s += `<path d="M0 90 Q200 150 400 90 T800 90" fill="none" stroke="#a1887f" stroke-width="2"/>`
      for (let i = 0; i < 14; i++) { const x = i * 60 + 20; const y = 90 + Math.sin((x / 800) * Math.PI * 2) * -30 + 16; s += `<circle cx="${x}" cy="${y}" r="7" fill="${['#ffe082', '#f8bbd0', '#b2ebf2'][i % 3]}"/><circle cx="${x}" cy="${y}" r="16" fill="${['#ffe082', '#f8bbd0', '#b2ebf2'][i % 3]}" opacity="0.25"/>` }
      // piso + alfombra
      s += `<rect y="860" width="800" height="340" fill="url(#f)"/>`
      for (let x = 0; x < 800; x += 100) s += `<path d="M${x} 860 V1200" stroke="#c48b72" stroke-width="2" opacity="0.5"/>`
      s += `<ellipse cx="400" cy="1110" rx="300" ry="70" fill="#fff3e0"/><ellipse cx="400" cy="1110" rx="250" ry="52" fill="none" stroke="#f8bbd0" stroke-width="10" stroke-dasharray="4 14" stroke-linecap="round"/>`
      break
    }
    case 'jardin': {
      s += `<defs>${grad('sk', ['#bfe6ff', '#fef6e4'])}${grad('g', ['#a8d8a0', '#7fbf7a'])}</defs><rect width="800" height="1200" fill="url(#sk)"/>`
      s += `<circle cx="660" cy="170" r="60" fill="#fff6c2"/><circle cx="660" cy="170" r="100" fill="#fff6c2" opacity="0.35"/>`
      for (const [x, y, k] of [[150, 160, 1], [420, 110, 0.8], [700, 330, 0.7]]) s += `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff" opacity="0.9"><ellipse cx="0" cy="0" rx="60" ry="26"/><ellipse cx="-30" cy="-14" rx="34" ry="26"/><ellipse cx="24" cy="-20" rx="34" ry="30"/></g>`
      s += `<path d="M0 760 Q200 690 400 740 T800 720 V1200 H0z" fill="#b9e0b0"/>`
      s += `<path d="M0 860 Q250 800 520 850 T800 830 V1200 H0z" fill="url(#g)"/>`
      // arco de flores
      s += `<path d="M190 900 V520 Q400 300 610 520 V900" fill="none" stroke="#8d6e63" stroke-width="14"/>`
      for (let i = 0; i < 26; i++) { const t = i / 25; const a = Math.PI * (1 - t); const x = 400 + Math.cos(a) * 210; const y = 520 - Math.sin(a) * 200; s += `<circle cx="${x}" cy="${y}" r="${12 + r() * 8}" fill="${['#f8bbd0', '#fff', '#f48fb1', '#ffe0b2'][i % 4]}"/><circle cx="${x + 10}" cy="${y + 8}" r="6" fill="#81c784"/>` }
      for (let i = 0; i < 40; i++) { const x = r() * 800; const y = 900 + r() * 300; s += `<g transform="translate(${x} ${y})"><circle r="9" fill="${['#f48fb1', '#fff59d', '#ce93d8', '#fff'][i % 4]}"/><circle r="3.5" fill="#ffb74d"/></g>` }
      break
    }
    case 'pasarela': {
      s += `<defs>${grad('bg', ['#e9dcf7', '#f8d3e3', '#fde9ef'])}${grad('rw', ['#fff4f8', '#f6b9cf'])}<radialGradient id="sp"><stop offset="0" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
      s += `<rect width="800" height="1200" fill="url(#bg)"/>`
      // cortinas suaves
      s += `<path d="M0 0 H150 Q100 300 130 620 Q60 640 0 620z" fill="#f4bfd3" opacity="0.8"/><path d="M800 0 H650 Q700 300 670 620 Q740 640 800 620z" fill="#f4bfd3" opacity="0.8"/>`
      s += `<path d="M0 0 H800 V60 Q700 100 600 60 Q500 100 400 60 Q300 100 200 60 Q100 100 0 60z" fill="#efb0c8"/>`
      for (let i = 0; i < 9; i++) s += `<path d="M${40 + i * 90} 60 L${-60 + i * 110} 900 L${150 + i * 90} 900z" fill="#fff" opacity="0.12"/>`
      for (let i = 0; i < 12; i++) s += `<circle cx="${30 + i * 68}" cy="86" r="8" fill="#fff6d6"/><circle cx="${30 + i * 68}" cy="86" r="20" fill="#fff6d6" opacity="0.35"/>`
      s += `<ellipse cx="400" cy="650" rx="330" ry="520" fill="url(#sp)"/>`
      // público (siluetas pastel)
      for (let i = 0; i < 18; i++) { const x = i * 46 + (i % 2) * 10; s += `<circle cx="${x}" cy="${920 + (i % 3) * 8}" r="22" fill="#d9c6ea"/><rect x="${x - 26}" y="${940 + (i % 3) * 8}" width="52" height="80" rx="22" fill="#d9c6ea"/>` }
      s += `<path d="M250 860 L550 860 L700 1200 L100 1200z" fill="url(#rw)"/><path d="M250 860 L550 860" stroke="#fff" stroke-width="5"/>`
      for (let i = 0; i < 26; i++) s += `<path transform="translate(${r() * 800} ${r() * 820}) scale(${0.5 + r() * 0.8})" d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2z" fill="#fff" opacity="${0.5 + r() * 0.5}"/>`
      break
    }
    case 'cafe': {
      s += `<defs>${grad('w', ['#fff1e0', '#f6dcc2'])}</defs><rect width="800" height="1200" fill="url(#w)"/>`
      for (let x = 0; x < 800; x += 40) s += `<rect x="${x}" y="0" width="20" height="560" fill="#fde7d4"/>`
      s += `<rect y="560" width="800" height="16" fill="#c49a7a"/><rect y="576" width="800" height="300" fill="#e8c9ac"/>`
      for (let x = 0; x < 800; x += 80) s += `<rect x="${x + 6}" y="600" width="68" height="250" rx="8" fill="none" stroke="#c49a7a" stroke-width="4" opacity="0.6"/>`
      // pizarra del menú
      s += `<rect x="520" y="150" width="210" height="260" rx="12" fill="#4e5d52" stroke="#a1887f" stroke-width="12"/>`
      s += `<text x="625" y="205" font-family="Georgia, serif" font-size="30" fill="#fff" text-anchor="middle">Menú</text>`
      s += `<path d="M560 240 H690 M560 280 H670 M560 320 H680 M560 360 H650" stroke="#fff" stroke-width="3" stroke-dasharray="6 6" opacity="0.7"/>`
      // lámparas
      for (const x of [120, 330]) s += `<path d="M${x} 0 V120" stroke="#6d4c41" stroke-width="3"/><path d="M${x - 40} 160 Q${x} 100 ${x + 40} 160z" fill="#ffcc80"/><ellipse cx="${x}" cy="168" rx="30" ry="10" fill="#fff59d" opacity="0.7"/>`
      // repisa con tazas
      s += `<rect x="40" y="400" width="260" height="12" rx="6" fill="#a1887f"/>`
      for (let i = 0; i < 4; i++) s += `<g transform="translate(${70 + i * 60} 370)"><rect width="34" height="30" rx="6" fill="${['#fff', '#f8bbd0', '#b2dfdb', '#ffe0b2'][i]}"/><path d="M34 8 q12 0 12 10 q0 8 -12 8" fill="none" stroke="#fff" stroke-width="4"/></g>`
      s += `<rect y="876" width="800" height="324" fill="#b98c6e"/>`
      for (let y = 876; y < 1200; y += 40) for (let x = (y / 40) % 2 ? 0 : 40; x < 800; x += 80) s += `<rect x="${x}" y="${y}" width="40" height="40" fill="#a77b5e"/>`
      break
    }
    case 'playa': {
      s += `<defs>${grad('sk', ['#ffb3a7', '#ffd8a8', '#fff0c9'])}${grad('se', ['#7fc8e0', '#4e9cc4'])}</defs><rect width="800" height="1200" fill="url(#sk)"/>`
      s += `<circle cx="400" cy="640" r="120" fill="#fff3b0" opacity="0.9"/>`
      s += `<rect y="640" width="800" height="260" fill="url(#se)"/>`
      for (let i = 0; i < 12; i++) s += `<path d="M${r() * 700} ${660 + i * 20} h${40 + r() * 80}" stroke="#fff" stroke-width="3" opacity="0.5" stroke-linecap="round"/>`
      s += `<path d="M0 880 Q200 850 400 880 T800 870 V1200 H0z" fill="#f6dfb4"/>`
      s += `<path d="M0 900 Q200 870 400 900 T800 890" fill="none" stroke="#fff" stroke-width="8" opacity="0.7"/>`
      // palmera
      s += `<path d="M700 1100 Q690 860 640 640" stroke="#8d6e63" stroke-width="20" fill="none" stroke-linecap="round"/>`
      for (const a of [-70, -30, 10, 50, 100, 150]) s += `<path transform="translate(640 640) rotate(${a})" d="M0 0 Q60 -30 130 10 Q60 -10 0 0z" fill="#66bb6a"/>`
      for (let i = 0; i < 8; i++) s += `<path d="M${100 + i * 50} ${200 + (i % 3) * 40} q8 -8 16 0 q8 -8 16 0" fill="none" stroke="#8d6e63" stroke-width="2" opacity="0.5"/>`
      s += `<g transform="translate(130 1020)"><path d="M0 0 l20 -24 l20 24z" fill="#f48fb1"/><circle cx="60" cy="10" r="10" fill="#fff"/></g>`
      break
    }
    case 'noche': {
      s += `<defs>${grad('sk', ['#3b3f86', '#6f64ad', '#c39bd3', '#f2c4d8'])}</defs><rect width="800" height="1200" fill="url(#sk)"/>`
      for (let i = 0; i < 160; i++) s += `<circle cx="${r() * 800}" cy="${r() * 900}" r="${0.6 + r() * 2}" fill="#fff" opacity="${0.3 + r() * 0.7}"/>`
      s += `<circle cx="620" cy="190" r="70" fill="#fff8e1"/><circle cx="650" cy="170" r="66" fill="#3f4288"/>`
      s += `<circle cx="620" cy="190" r="140" fill="#fff8e1" opacity="0.08"/>`
      s += `<path d="M0 900 Q150 820 300 880 T600 860 T800 880 V1200 H0z" fill="#9a7fbf"/>`
      s += `<path d="M0 980 Q200 930 400 980 T800 960 V1200 H0z" fill="#7d68a8"/>`
      for (let i = 0; i < 20; i++) s += `<circle cx="${r() * 800}" cy="${900 + r() * 250}" r="3" fill="#fff59d" opacity="0.8"/><circle cx="${r() * 800}" cy="${900 + r() * 250}" r="10" fill="#fff59d" opacity="0.12"/>`
      break
    }
    case 'bosque': {
      s += `<defs>${grad('sk', ['#cdeccf', '#f1f8e9'])}</defs><rect width="800" height="1200" fill="url(#sk)"/>`
      for (let i = 0; i < 4; i++) s += `<path d="M${-100 + i * 260} 0 L${40 + i * 260} 0 L${200 + i * 200} 1000 L${60 + i * 200} 1000z" fill="#fffde7" opacity="0.35"/>`
      for (const [x, w, c] of [[40, 70, '#6d8f6b'], [180, 50, '#7fa17c'], [620, 60, '#6d8f6b'], [740, 80, '#5c7d5a']] as [number, number, string][]) {
        s += `<rect x="${x - w / 2}" y="0" width="${w}" height="1000" fill="${c}"/>`
      }
      s += `<path d="M0 0 H800 V180 Q700 260 600 190 Q500 280 400 200 Q300 280 200 190 Q100 260 0 180z" fill="#81c784" opacity="0.85"/>`
      s += `<path d="M0 940 Q200 880 400 930 T800 920 V1200 H0z" fill="#8bc48a"/>`
      // hongos
      for (const [x, y, k] of [[120, 1010, 1.2], [180, 1040, 0.8], [660, 1000, 1], [700, 1050, 0.7]]) s += `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-8" y="0" width="16" height="30" rx="6" fill="#fff8e1"/><path d="M-30 4 Q0 -40 30 4z" fill="#ef5350"/><circle cx="-10" cy="-8" r="4" fill="#fff"/><circle cx="8" cy="-14" r="3" fill="#fff"/></g>`
      for (let i = 0; i < 35; i++) s += `<circle cx="${r() * 800}" cy="${r() * 1000}" r="${2 + r() * 3}" fill="#fff59d" opacity="${0.4 + r() * 0.5}"/>`
      break
    }
    case 'castillo': {
      s += `<defs>${grad('w', ['#efe3f6', '#d9c6ea'])}${grad('fl', ['#c9a96e', '#8c6d3f'])}</defs><rect width="800" height="1200" fill="url(#w)"/>`
      for (const x of [60, 540]) s += `<rect x="${x}" y="120" width="200" height="560" rx="100" fill="#b3e5fc" stroke="#e6c77a" stroke-width="14"/><path d="M${x + 100} 120 V680 M${x} 380 H${x + 200}" stroke="#e6c77a" stroke-width="8"/>`
      s += `<path d="M300 0 Q400 80 500 0" fill="none" stroke="#e6c77a" stroke-width="6"/>`
      // candelabro
      s += `<path d="M400 0 V70" stroke="#c9a96e" stroke-width="4"/><path d="M320 100 Q400 150 480 100" stroke="#c9a96e" stroke-width="6" fill="none"/>`
      for (const x of [320, 360, 400, 440, 480]) s += `<rect x="${x - 4}" y="78" width="8" height="20" fill="#fff"/><ellipse cx="${x}" cy="72" rx="4" ry="8" fill="#ffca28"/><circle cx="${x}" cy="72" r="16" fill="#ffecb3" opacity="0.4"/>`
      // cortinas
      s += `<path d="M0 0 H140 Q90 400 120 800 H0z" fill="#ad1457" opacity="0.85"/><path d="M800 0 H660 Q710 400 680 800 H800z" fill="#ad1457" opacity="0.85"/>`
      s += `<rect y="860" width="800" height="340" fill="url(#fl)"/>`
      s += `<path d="M300 860 L500 860 L620 1200 L180 1200z" fill="#c2185b"/><path d="M310 860 L490 860" stroke="#f8bbd0" stroke-width="4"/>`
      break
    }
    case 'nieve': {
      s += `<defs>${grad('sk', ['#d6e8f5', '#f3f8fc'])}</defs><rect width="800" height="1200" fill="url(#sk)"/>`
      // chimenea
      s += `<rect x="520" y="520" width="240" height="360" fill="#bc8f7a"/><rect x="560" y="640" width="160" height="240" rx="70" fill="#3e2723"/>`
      s += `<path d="M590 880 Q640 730 690 880z" fill="#ff9800"/><path d="M610 880 Q640 790 670 880z" fill="#ffeb3b"/>`
      s += `<rect x="500" y="500" width="280" height="26" rx="6" fill="#8d6e63"/>`
      for (let i = 0; i < 5; i++) s += `<path d="M${540 + i * 48} 526 v60 l14 -10 l14 10 v-60" fill="${['#e53935', '#43a047', '#fff'][i % 3]}"/>`
      // ventana nevada
      s += `<rect x="60" y="180" width="260" height="300" rx="14" fill="#9fc3df" stroke="#fff" stroke-width="12"/><path d="M190 180 V480 M60 330 H320" stroke="#fff" stroke-width="8"/>`
      s += `<path d="M66 460 Q190 420 314 460 V474 H66z" fill="#fff"/>`
      s += `<rect y="880" width="800" height="320" fill="#d7b899"/><ellipse cx="380" cy="1080" rx="260" ry="60" fill="#e57373" opacity="0.7"/>`
      for (let i = 0; i < 80; i++) s += `<circle cx="${r() * 800}" cy="${r() * 1200}" r="${1.5 + r() * 3}" fill="#fff" opacity="${0.5 + r() * 0.5}"/>`
      break
    }
    case 'navidad': {
      s += `<defs>${grad('nw', ['#fbe3ea', '#f6d2dd'])}${grad('nf', ['#e9c2a8', '#d9a98d'])}${grad('nsky', ['#5b5fa8', '#b9a6d9'])}${grad('ntree', ['#8fcfae', '#5fa88a'])}</defs>`
      s += `<rect width="800" height="1200" fill="url(#nw)"/>`
      // papel tapiz de rayas suaves
      for (let x = 0; x < 800; x += 56) s += `<rect x="${x}" y="0" width="22" height="860" fill="#fff" opacity="0.28"/>`
      // ventana con noche nevada
      s += `<rect x="64" y="190" width="220" height="270" rx="110" fill="url(#nsky)" stroke="#fff" stroke-width="12"/>`
      for (let i = 0; i < 22; i++) s += `<circle cx="${84 + r() * 180}" cy="${210 + r() * 220}" r="${1.5 + r() * 2.5}" fill="#fff" opacity="${0.6 + r() * 0.4}"/>`
      s += `<path d="M76 430 Q174 392 272 430 V452 H76z" fill="#fff"/><path d="M174 190 V460 M64 320 H284" stroke="#fff" stroke-width="7"/>`
      s += `<path d="M104 182 q70 30 140 0" fill="none" stroke="#7fbf9f" stroke-width="14" stroke-linecap="round"/><circle cx="174" cy="196" r="10" fill="#f48fb1"/>`
      // guirnalda de luces
      s += `<path d="M0 86 Q200 146 400 86 T800 86" fill="none" stroke="#8fae96" stroke-width="5"/>`
      for (let i = 0; i < 14; i++) { const x = i * 60 + 20; const y = 86 + Math.sin((x / 800) * Math.PI * 2) * -30 + 16; const c = ['#ffe082', '#f48fb1', '#b2ebf2', '#c5e1a5'][i % 4]; s += `<circle cx="${x}" cy="${y}" r="8" fill="${c}"/><circle cx="${x}" cy="${y}" r="18" fill="${c}" opacity="0.28"/>` }
      // chimenea con calcetines
      s += `<rect x="24" y="560" width="250" height="300" rx="10" fill="#f1d4c4"/><rect x="58" y="660" width="182" height="200" rx="80" fill="#6d4c41"/>`
      s += `<path d="M96 860 Q148 720 202 860z" fill="#ffb74d"/><path d="M120 860 Q148 770 178 860z" fill="#fff176"/>`
      s += `<rect x="10" y="540" width="278" height="28" rx="8" fill="#e5b9a5"/>`
      for (let i = 0; i < 3; i++) { const x = 48 + i * 82; const c = ['#f48fb1', '#9fd8c3', '#ce93d8'][i]; s += `<path d="M${x} 568 h34 v56 q0 18 -18 18 h-30 q-12 0 -12 -12 q0 -12 14 -12 h12z" fill="${c}"/><rect x="${x - 2}" y="566" width="38" height="14" rx="5" fill="#fff"/>` }
      // árbol de Navidad
      s += `<rect x="586" y="800" width="36" height="60" rx="6" fill="#a1887f"/>`
      for (const [y, w] of [[420, 120], [540, 170], [660, 220]] as const) s += `<path d="M604 ${y - 130} L${604 + w} ${y + 150} Q604 ${y + 176} ${604 - w} ${y + 150}Z" fill="url(#ntree)"/>`
      s += `<path d="M520 520 Q604 556 690 512 M494 650 Q604 700 716 640 M470 776 Q604 834 742 768" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.85"/>`
      for (let i = 0; i < 18; i++) { const y = 330 + ((i + r() * 0.8) / 18) * 480; const w = ((y - 290) / 546) * 225; const x = 604 + (r() * 2 - 1) * w * 0.72; s += `<circle cx="${x}" cy="${y}" r="${9 + r() * 5}" fill="${['#f48fb1', '#ffe082', '#b39ddb', '#80deea', '#ffab91'][i % 5]}" stroke="#fff" stroke-width="2"/>` }
      s += `<path d="M604 248 l12 26 l28 3 l-21 19 l6 28 l-25 -14 l-25 14 l6 -28 l-21 -19 l28 -3z" fill="#ffe082" stroke="#ffca28" stroke-width="3" stroke-linejoin="round"/>`
      // piso, alfombra y regalos
      s += `<rect y="860" width="800" height="340" fill="url(#nf)"/>`
      for (let x = 0; x < 800; x += 100) s += `<path d="M${x} 860 V1200" stroke="#c99a80" stroke-width="2" opacity="0.5"/>`
      s += `<ellipse cx="400" cy="1110" rx="300" ry="70" fill="#fff8f0"/><ellipse cx="400" cy="1110" rx="250" ry="52" fill="none" stroke="#9fd8c3" stroke-width="10" stroke-dasharray="4 14" stroke-linecap="round"/>`
      for (const [x, y, w, h, c, k] of [[520, 830, 80, 70, '#f8bbd0', '#ec407a'], [610, 850, 64, 52, '#c5e1a5', '#7cb342'], [690, 822, 76, 80, '#b39ddb', '#7e57c2']] as const) {
        s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}"/><rect x="${x + w / 2 - 6}" y="${y}" width="12" height="${h}" fill="${k}" opacity="0.8"/><rect x="${x}" y="${y + h / 2 - 6}" width="${w}" height="12" fill="${k}" opacity="0.8"/>`
        s += `<path d="M${x + w / 2} ${y} q-22 -22 -26 -4 q4 12 26 4 q22 -22 26 -4 q-4 12 -26 4" fill="${k}"/>`
      }
      break
    }
    case 'liso':
    default:
      s += `<defs><radialGradient id="rg" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stop-color="#fff5f8"/><stop offset="1" stop-color="#f8c8d8"/></radialGradient></defs><rect width="800" height="1200" fill="url(#rg)"/>`
      for (let i = 0; i < 30; i++) { const x = r() * 800, y = r() * 1200; s += `<path transform="translate(${x} ${y}) scale(${0.6 + r()})" d="M0 -6 C4 -12 12 -6 0 4 C-12 -6 -4 -12 0 -6z" fill="#fff" opacity="0.6"/>` }
  }
  // sombra del piso bajo los pies
  s += `<ellipse cx="400" cy="1112" rx="110" ry="16" fill="#000" opacity="0.12"/>`
  return s
}
