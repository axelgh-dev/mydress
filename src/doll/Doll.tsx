import { memo, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { Outfit } from '../game/state'
import { buildLayers, scopeSvg, BODY, type Layer } from './layers'

interface Props {
  outfit: Outfit
  scene?: boolean
  className?: string
  zoom?: 'full' | 'face' | 'upper' | 'legs'
  animate?: boolean
}

const ZOOM: Record<string, string> = {
  full: 'translateY(0) scale(1)',
  face: 'translateY(22%) scale(2.5)',
  upper: 'translateY(16%) scale(1.7)',
  legs: 'translateY(-62%) scale(1.6)',
}

const FADE_MS = 320
const HOLD_MS = 650
const EASE = 'cubic-bezier(.22,.8,.3,1)'

// 'fade' = se desvanece; 'hold' = se queda debajo mientras aparece su reemplazo
type Leaving = 'fade' | 'hold'
type Shown = Layer & { leaving?: Leaving }

function group(key: string) {
  if (key.startsWith('front:') || key.startsWith('back:')) return key.slice(0, key.lastIndexOf('/'))
  return key.split(':')[0]
}

/** Mantiene un instante las capas que se van, para fundidos sin parpadeos. */
function useLayerTransitions(layers: Layer[]): Shown[] {
  const [shown, setShown] = useState<Shown[]>(layers)
  const prev = useRef<Shown[]>(layers)
  useEffect(() => {
    const now = new Set(layers.map((l) => l.key))
    const groups = new Set(layers.map((l) => group(l.key)))
    const old = prev.current.filter((l) => !l.leaving)
    const after = new Map<string, Shown[]>()
    let anchor = '^'
    for (const l of old) {
      if (now.has(l.key)) { anchor = l.key; continue }
      const mode: Leaving = groups.has(group(l.key)) ? 'hold' : 'fade'
      after.set(anchor, [...(after.get(anchor) ?? []), { ...l, leaving: mode }])
    }
    const out: Shown[] = [...(after.get('^') ?? [])]
    for (const l of layers) out.push(l, ...(after.get(l.key) ?? []))
    prev.current = out
    setShown(out)
    if (out.some((l) => l.leaving)) {
      const t = window.setTimeout(() => {
        prev.current = prev.current.filter((l) => !l.leaving)
        setShown(prev.current)
      }, HOLD_MS)
      return () => window.clearTimeout(t)
    }
  }, [layers])
  return shown
}

const fadeStyle = (visible: boolean): React.CSSProperties => ({
  opacity: visible ? 1 : 0,
  transition: `opacity ${FADE_MS}ms ${EASE}, filter 380ms ${EASE}`,
})

/** Capa que aparece suavemente cuando termina de cargar y se desvanece al salir. */
const LayerView = memo(
  function LayerView({ l, uid, leaving }: { l: Layer; uid: string; leaving?: Leaving }) {
    const [ready, setReady] = useState(l.kind !== 'img' && l.kind !== 'tint')
    const [entered, setEntered] = useState(false)
    useEffect(() => {
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)))
      return () => cancelAnimationFrame(r)
    }, [])
    const visible = leaving === 'hold' || (ready && entered && leaving !== 'fade')

    if (l.kind === 'img') {
      return (
        <img
          src={l.src}
          alt=""
          draggable={false}
          decoding="async"
          onLoad={() => setReady(true)}
          className="pointer-events-none absolute inset-0 h-full w-full select-none"
          style={{ ...fadeStyle(visible), filter: l.filter ?? 'none' }}
        />
      )
    }
    if (l.kind === 'tint') {
      // cabello teñible: color recortado con la máscara + sombreado multiplicado encima
      const mask = { WebkitMaskImage: `url(${l.mask})`, maskImage: `url(${l.mask})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' }
      return (
        <div className="pointer-events-none absolute inset-0" style={{ ...fadeStyle(visible), isolation: 'isolate' }}>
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
        style={l.key === 'head' ? undefined : fadeStyle(visible)}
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

function DollBase({ outfit, scene = true, className = '', zoom = 'full', animate = true }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const layers = useMemo(() => buildLayers(outfit, { scene }), [outfit, scene])
  const shown = useLayerTransitions(layers)
  const isScene = (l: Layer) => l.key.startsWith('scene:')
  return (
    <div className={`relative aspect-[2/3] overflow-hidden ${className}`}>
      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: ZOOM[zoom], transformOrigin: '50% 24%', transition: `transform 900ms ${EASE}` }}
      >
        {shown.filter(isScene).map((l) => <LayerView key={l.key} l={l} uid={uid} leaving={l.leaving} />)}
        <div className={`absolute inset-0 ${animate ? 'animate-breathe' : ''}`}>
          {shown.filter((l) => !isScene(l)).map((l) => <LayerView key={l.key} l={l} uid={uid} leaving={l.leaving} />)}
        </div>
      </div>
    </div>
  )
}

export const Doll = memo(DollBase)
