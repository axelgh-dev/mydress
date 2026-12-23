import { memo, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { Outfit } from '../game/state'
import { buildLayers, ensureLoaded, isLoaded, layerImages, scopeSvg, BODY, type Layer } from './layers'

interface Props {
  outfit: Outfit
  scene?: boolean
  className?: string
  zoom?: 'full' | 'face' | 'upper' | 'legs'
  animate?: boolean
  /** complexión de la clienta: ancho y alto (sutil, p. ej. 0.96–1.04) */
  build?: { sx: number; sy: number }
}

const ZOOM: Record<string, string> = {
  full: 'translateY(0) scale(1)',
  face: 'translateY(22%) scale(2.5)',
  upper: 'translateY(16%) scale(1.7)',
  legs: 'translateY(-62%) scale(1.6)',
}

const SNOWY = new Set(['navidad', 'nieve'])

/** Copitos de nieve cayendo suave sobre el fondo (detrás de la muñeca). */
const Snow = memo(function Snow() {
  const [flakes] = useState(() =>
    Array.from({ length: 26 }, (_, i) => ({ x: (i * 37) % 100, size: 3 + ((i * 7) % 5), dur: 7 + ((i * 13) % 7), delay: -((i * 17) % 12), drift: ((i % 5) - 2) * 6 })),
  )
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ animation: 'fadeIn 1s ease-out both' }}>
      {flakes.map((f, i) => (
        <div key={i} className="absolute top-0 h-full" style={{ left: `${f.x}%`, animation: `snowFall ${f.dur}s linear ${f.delay}s infinite`, ['--drift' as string]: `${f.drift}px` }}>
          <div className="rounded-full bg-white" style={{ width: f.size, height: f.size, opacity: 0.85, boxShadow: '0 0 4px rgba(255,255,255,.9)' }} />
        </div>
      ))}
    </div>
  )
})

const FADE_MS = 320
const HOLD_MS = 650
const EASE = 'cubic-bezier(.22,.8,.3,1)'

// 'fade' = se desvanece; 'hold' = se queda debajo mientras aparece su reemplazo
type Leaving = 'fade' | 'hold'
type Shown = Layer & { leaving?: Leaving }

function group(key: string) {
  if (key.startsWith('front:') || key.startsWith('back:')) return key.split(':').slice(0, 2).join(':')
  return key.split(':')[0]
}

// por si la red se cae del todo: después de esto se aplica igual (las capas aparecen al llegar)
const LOAD_TIMEOUT = 20000

/**
 * Cambios de ropa sin huecos ni encimados:
 * 1. espera a que las imágenes nuevas estén descargadas y decodificadas (mientras, se ve el look anterior completo);
 * 2. si llega otro cambio mientras tanto, solo se aplica el último;
 * 3. aplica todo junto: lo nuevo aparece con un fundido y lo que se va se desvanece justo detrás.
 */
function useLayerTransitions(layers: Layer[]): { shown: Shown[]; pending: boolean } {
  const [shown, setShown] = useState<Shown[]>(layers)
  const [pending, setPending] = useState(false)
  const prev = useRef<Shown[]>(layers)
  const gen = useRef(0)
  const cleanup = useRef<number | undefined>(undefined)
  const first = useRef(true)

  useEffect(() => {
    const g = ++gen.current
    const apply = () => {
      if (g !== gen.current) return
      window.clearTimeout(cleanup.current)
      const now = new Set(layers.map((l) => l.key))
      const groups = new Set(layers.map((l) => group(l.key)))
      const old = prev.current.filter((l) => !l.leaving)
      // si entra algo nuevo, todo lo que se va espera a que lo nuevo aparezca (p. ej. vestido que reemplaza blusa y falda)
      const before = new Set(old.map((l) => l.key))
      const entering = layers.some((l) => !before.has(l.key) && l.kind !== 'svg')
      const after = new Map<string, Shown[]>()
      let anchor = '^'
      for (const l of old) {
        if (now.has(l.key)) { anchor = l.key; continue }
        const mode: Leaving = entering || groups.has(group(l.key)) ? 'hold' : 'fade'
        after.set(anchor, [...(after.get(anchor) ?? []), { ...l, leaving: mode }])
      }
      const out: Shown[] = [...(after.get('^') ?? [])]
      for (const l of layers) out.push(l, ...(after.get(l.key) ?? []))
      prev.current = out
      setShown(out)
      setPending(false)
      if (out.some((l) => l.leaving)) {
        cleanup.current = window.setTimeout(() => {
          prev.current = prev.current.filter((l) => !l.leaving)
          setShown(prev.current)
        }, HOLD_MS)
      }
    }
    if (first.current) { first.current = false; layers.flatMap(layerImages).forEach((u) => void ensureLoaded(u)); return }
    const need = layers.flatMap(layerImages).filter((u) => !isLoaded(u))
    if (!need.length) { apply(); return }
    setPending(true)
    const t = window.setTimeout(apply, LOAD_TIMEOUT)
    Promise.all(need.map((u) => ensureLoaded(u))).then(() => { window.clearTimeout(t); apply() })
    return () => window.clearTimeout(t)
  }, [layers])

  useEffect(() => () => window.clearTimeout(cleanup.current), [])
  return { shown, pending }
}

// lo que se va espera un instante para que lo nuevo ya esté apareciendo encima (fundido cruzado, sin huecos)
const fadeStyle = (visible: boolean, leaving?: Leaving): React.CSSProperties => ({
  opacity: visible ? 1 : 0,
  transition: leaving === 'hold' ? `opacity 260ms ease-out 240ms` : `opacity ${FADE_MS}ms ${EASE}, filter 380ms ${EASE}`,
})

/** Capa que aparece suavemente cuando termina de cargar y se desvanece al salir. */
const LayerView = memo(
  function LayerView({ l, uid, leaving }: { l: Layer; uid: string; leaving?: Leaving }) {
    const [ready, setReady] = useState(() => layerImages(l).every(isLoaded) || (l.kind !== 'img' && l.kind !== 'tint'))
    const [entered, setEntered] = useState(false)
    useEffect(() => {
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)))
      return () => cancelAnimationFrame(r)
    }, [])
    const visible = ready && entered && !leaving

    if (l.kind === 'img') {
      return (
        <img
          src={l.src}
          alt=""
          draggable={false}
          decoding="async"
          onLoad={() => setReady(true)}
          className="pointer-events-none absolute inset-0 h-full w-full select-none"
          style={{ ...fadeStyle(visible, leaving), filter: l.filter ?? 'none' }}
        />
      )
    }
    if (l.kind === 'tint') {
      // cabello teñible: color recortado con la máscara + sombreado multiplicado encima
      const mask = { WebkitMaskImage: `url(${l.mask})`, maskImage: `url(${l.mask})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' }
      return (
        <div className="pointer-events-none absolute inset-0" style={{ ...fadeStyle(visible, leaving), isolation: 'isolate' }}>
          <div className="absolute inset-0" style={{ ...mask, backgroundColor: l.color, transition: `background-color 450ms ${EASE}` }} />
          <img src={l.shade} alt="" draggable={false} decoding="async" onLoad={() => setReady(true)} className="absolute inset-0 h-full w-full" style={{ mixBlendMode: 'multiply' }} />
        </div>
      )
    }
    if (l.kind === 'body') {
      return (
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: l.skin,
              transition: `background-color 450ms ${EASE}`,
              WebkitMaskImage: `url(${BODY.mask})`,
              maskImage: `url(${BODY.mask})`,
              WebkitMaskSize: '100% 100%',
              maskSize: '100% 100%',
            }}
          />
          <img src={BODY.shade} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
          <img src={BODY.detail} alt="" draggable={false} className="absolute inset-0 h-full w-full opacity-70" />
        </div>
      )
    }
    return (
      <svg
        viewBox="0 0 800 1200"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={l.key === 'head' ? undefined : fadeStyle(visible, leaving)}
        dangerouslySetInnerHTML={{ __html: scopeSvg(l.svg, `${uid}${l.key.replace(/[^a-zA-Z0-9]/g, '')}`) }}
      />
    )
  },
  (a, b) => {
    if (a.uid !== b.uid || a.leaving !== b.leaving || a.l.key !== b.l.key || a.l.kind !== b.l.kind) return false
    const x = a.l as Record<string, unknown>, y = b.l as Record<string, unknown>
    return x.src === y.src && x.filter === y.filter && x.svg === y.svg && x.skin === y.skin && x.color === y.color && x.shade === y.shade
  },
)

function DollBase({ outfit, scene = true, className = '', zoom = 'full', animate = true, build }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const layers = useMemo(() => buildLayers(outfit, { scene }), [outfit, scene])
  const { shown, pending } = useLayerTransitions(layers)
  const isScene = (l: Layer) => l.key.startsWith('scene:')
  return (
    <div className={`relative aspect-[2/3] overflow-hidden ${className}`}>
      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: ZOOM[zoom], transformOrigin: '50% 24%', transition: `transform 900ms ${EASE}` }}
      >
        {shown.filter(isScene).map((l) => <LayerView key={l.key} l={l} uid={uid} leaving={l.leaving} />)}
        {scene && SNOWY.has(outfit.scene) && <Snow />}
        <div className="absolute inset-0" style={build ? { transform: `scale(${build.sx}, ${build.sy})`, transformOrigin: '50% 93%', transition: `transform 700ms ${EASE}` } : undefined}>
          <div className={`absolute inset-0 ${animate ? 'animate-breathe' : ''}`}>
            {shown.filter((l) => !isScene(l)).map((l) => <LayerView key={l.key} l={l} uid={uid} leaving={l.leaving} />)}
          </div>
        </div>
      </div>
      {/* si la red va lenta, un brillito discreto avisa que la prenda viene en camino */}
      {pending && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2" style={{ animation: 'fadeIn .3s ease-out .35s both' }}>
          <div className="flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-blush-500 shadow-sm ring-1 ring-blush-100">
            <span className="inline-block animate-spin-slow" style={{ animationDuration: '1.6s' }}>✿</span> un momentito…
          </div>
        </div>
      )}
    </div>
  )
}

export const Doll = memo(DollBase)
