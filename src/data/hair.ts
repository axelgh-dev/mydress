// Peinados en imagen (colección casual): capa trasera "b", capa superior "a" y flequillos.
// Se tiñen con cualquier color: máscara (-m) + sombreado en gris (-s).
export const RASTER_HAIR = [
  { id: 'r1', name: 'Bob liso' },
  { id: 'r2', name: 'Melena media' },
  { id: 'r3', name: 'Rizos cortos' },
  { id: 'r4', name: 'Coleta de lado' },
  { id: 'r5', name: 'Chonguitos altos' },
  { id: 'r6', name: 'Larga y lisa' },
  { id: 'r7', name: 'Melena con volumen' },
  { id: 'r8', name: 'Larguísima' },
  { id: 'r9', name: 'Dos trencitas' },
  { id: 'r10', name: 'Cola alta' },
]
export const RASTER_BANGS = [
  { id: 'f0', name: 'Sin flequillo' },
  { id: 'f1', name: 'Flequillo corto' },
  { id: 'f2', name: 'Mechones sueltos' },
  { id: 'f3', name: 'Despeinado' },
  { id: 'f4', name: 'Cortina larga' },
  { id: 'f5', name: 'Flequillo recto' },
  { id: 'f6', name: 'Raya al medio' },
  { id: 'f7', name: 'Ondas recogidas' },
  { id: 'f8', name: 'Copete de lado' },
  { id: 'f9', name: 'De lado' },
  { id: 'f10', name: 'Corona trenzada' },
]
export const isRasterHair = (style: string) => /^r\d+$/.test(style)
export const isRasterBangs = (b: string) => /^f\d+$/.test(b)
/** Flequillo por defecto al cambiar entre familias de peinado. */
export function bangsFor(style: string, current: string) {
  if (isRasterHair(style)) return isRasterBangs(current) ? current : 'f6'
  return isRasterBangs(current) ? 'recto' : current
}
