// Paletas inspiradas en "color palettes.png" de los assets.
export const SKIN = [
  '#fde7d9', '#f6d3bf', '#efc0a1', '#e3ab88', '#cc9068', '#a86e4c', '#7d4f36', '#5a3726',
  '#f7cfe0', '#d9cdf2', '#c9e4f2', '#cdebd0', '#c6c3cf',
]
export const HAIR = [
  '#2b1d1a', '#4a2e22', '#6b3e2e', '#8a5a3b', '#b87f4e', '#e2bb7c', '#f3e2bd', '#d9d6df',
  '#9e3324', '#d0663f', '#7a2848', '#f4a3bd', '#c7a0dc', '#8bbce6', '#73c9b9', '#3a4b86',
]
export const EYES = [
  '#5a8f6a', '#7a4b2a', '#3f6fb5', '#8a6bc4', '#c39a2b', '#2f2a2e', '#c0445c', '#3ba99c', '#7f8c99', '#e07aa8',
]
export const LIPS = [
  '#e07a8a', '#f2a0aa', '#c94a62', '#9b2d48', '#d9805e', '#b45a6e', '#7b3f6e', '#e8b4a0',
]

// Recolor de prendas con filtros CSS (también funcionan en canvas)
export interface Tint { id: string; name: string; filter: string; swatch: string }
const col = (h: number, s = 1.8, b = 1) => `sepia(1) saturate(${s}) hue-rotate(${h}deg) brightness(${b})`
export const TINTS: Tint[] = [
  { id: 'orig', name: 'Original', filter: 'none', swatch: 'conic-gradient(#f9a8c9,#ffe08a,#a5e3c8,#a8c8f9,#d6a8f9,#f9a8c9)' },
  { id: 'rosa', name: 'Rosa', filter: col(-60, 2.2, 1.05), swatch: '#f7a1bf' },
  { id: 'rojo', name: 'Cereza', filter: col(-40, 3.2, 0.9), swatch: '#d64553' },
  { id: 'durazno', name: 'Durazno', filter: col(-12, 1.9, 1.08), swatch: '#f6b48a' },
  { id: 'miel', name: 'Miel', filter: col(5, 2.2, 1.05), swatch: '#e9c36a' },
  { id: 'menta', name: 'Menta', filter: col(110, 1.5, 1.08), swatch: '#9fdcc0' },
  { id: 'bosque', name: 'Bosque', filter: col(75, 1.6, 0.8), swatch: '#5f8f5a' },
  { id: 'cielo', name: 'Cielo', filter: col(165, 1.9, 1.08), swatch: '#9ccbf2' },
  { id: 'marino', name: 'Marino', filter: col(185, 2.4, 0.72), swatch: '#3a5a9a' },
  { id: 'lila', name: 'Lila', filter: col(220, 1.6, 1.08), swatch: '#c6a8ec' },
  { id: 'uva', name: 'Uva', filter: col(245, 2.2, 0.8), swatch: '#7d4aa8' },
  { id: 'nieve', name: 'Nieve', filter: 'grayscale(1) brightness(1.45) contrast(0.95)', swatch: '#f4f1f4' },
  { id: 'carbon', name: 'Carbón', filter: 'grayscale(1) brightness(0.5) contrast(1.2)', swatch: '#3b3640' },
]
/** tintes internos (no aparecen en el selector): p. ej. pecas más marcadas para piel morena */
const SPECIAL_TINTS = [
  { id: 'marcado', name: 'Marcado', filter: 'brightness(0.7) saturate(1.2) drop-shadow(0 0 0 rgba(90,48,28,.55))', swatch: '#5a3020' },
]
export const TINT_BY_ID: Record<string, Tint> = Object.fromEntries([...TINTS, ...SPECIAL_TINTS].map((t) => [t.id, t]))
