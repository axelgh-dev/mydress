import { useEffect, useState, type ReactNode } from 'react'
import { levelFromXp } from '../game/state'

export function CoinPill({ coins, className = '' }: { coins: number; className?: string }) {
  const [shown, setShown] = useState(coins)
  const [bump, setBump] = useState(false)
  useEffect(() => {
    if (shown === coins) return
    setBump(true)
    const start = shown
    const diff = coins - start
    const t0 = performance.now()
    let raf = 0
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 700)
      setShown(Math.round(start + diff * k))
      if (k < 1) raf = requestAnimationFrame(step)
      else setBump(false)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coins])
  return (
    <div className={`flex items-center gap-1.5 rounded-full bg-white/90 py-1 pr-3 pl-1 font-semibold text-amber-700 shadow-md ring-2 ring-amber-200 transition-transform ${bump ? 'scale-110' : ''} ${className}`}>
      <CoinIcon />
      <span className="tabular-nums">{shown}</span>
    </div>
  )
}

export function CoinIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="11" fill="#ffd66b" stroke="#e0a526" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="7.5" fill="#ffe597" />
      <path d="M12 15.6c-3-2-4.4-3.4-4.4-5a2.2 2.2 0 0 1 4.4-.6 2.2 2.2 0 0 1 4.4.6c0 1.6-1.4 3-4.4 5z" fill="#f08a5d" />
    </svg>
  )
}

export function LevelBadge({ xp }: { xp: number }) {
  const { level, into, need } = levelFromXp(xp)
  return (
    <div className="flex items-center gap-2 rounded-full bg-white/90 py-1 pr-3 pl-1 shadow-md ring-2 ring-blush-200">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-b from-blush-300 to-blush-500 text-sm font-bold text-white">{level}</span>
      <div className="h-2.5 w-16 overflow-hidden rounded-full bg-blush-100">
        <div className="h-full rounded-full bg-gradient-to-r from-blush-300 to-blush-500 transition-all duration-700" style={{ width: `${(into / need) * 100}%` }} />
      </div>
    </div>
  )
}

export function Modal({ open, onClose, children, className = '' }: { open: boolean; onClose?: () => void; children: ReactNode; className?: string }) {
  if (!open) return null
  return (
    <div className="safe-x fixed inset-0 z-50 grid animate-backdrop place-items-center bg-[rgba(120,80,110,.25)] p-4 backdrop-blur-[3px]" onClick={onClose}>
      <div className={`card-soft scroll-y max-h-[calc(100dvh-2rem)] w-full max-w-sm animate-pop p-5 ${className}`} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

export function IconButton({ children, onClick, label, className = '', active = false }: { children: ReactNode; onClick?: () => void; label: string; className?: string; active?: boolean }) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid h-11 w-11 place-items-center rounded-full text-xl shadow-[0_6px_16px_-8px_rgba(190,90,130,.5)] ring-2 transition duration-200 active:scale-90 ${active ? 'bg-blush-300 text-white ring-blush-200' : 'bg-white/90 ring-blush-100 hover:bg-white'} ${className}`}
    >
      {children}
    </button>
  )
}

/** Lluvia de confeti/corazones. */
export function Confetti({ count = 40 }: { count?: number }) {
  const [pieces] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 1.5,
      dur: 2.6 + Math.random() * 2,
      char: ['♥', '✦', '✿', '★', '•'][i % 5],
      color: ['#f080a4', '#ffd66b', '#9277d9', '#5fc9a0', '#f7a8c0'][i % 5],
      size: 12 + Math.random() * 16,
    })),
  )
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute top-0"
          style={{ left: `${p.left}%`, color: p.color, fontSize: p.size, animation: `fall ${p.dur}s ${p.delay}s ease-in forwards`, opacity: 0 }}
        >
          {p.char}
        </span>
      ))}
    </div>
  )
}

/** Destellos que salen de un punto (al ponerse una prenda). */
export function SparkleBurst({ x = 50, y = 45 }: { x?: number; y?: number }) {
  const [parts] = useState(() =>
    Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + Math.random() * 0.4
      const r = 40 + Math.random() * 50
      return { dx: Math.cos(a) * r, dy: Math.sin(a) * r, c: ['#fff', '#ffd66b', '#f7a8c0'][i % 3], s: 8 + Math.random() * 10 }
    }),
  )
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {parts.map((p, i) => (
        <span
          key={i}
          className="absolute"
          style={{
            left: `${x}%`, top: `${y}%`, color: p.c, fontSize: p.s,
            textShadow: '0 0 6px rgba(255,255,255,.9)',
            ['--dx' as string]: `${p.dx}px`, ['--dy' as string]: `${p.dy}px`,
            animation: 'sparkle .7s ease-out forwards',
          }}
        >
          ✦
        </span>
      ))}
    </div>
  )
}

export function Stars({ n, size = 22 }: { n: number; size?: number }) {
  return (
    <div className="flex gap-0.5">
      {[0, 1, 2].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24">
          <path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill={i < n ? '#ffcf4a' : '#f3dbe4'} stroke={i < n ? '#e7a514' : '#e9c3d1'} strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  )
}

export function Toast({ text }: { text: string | null }) {
  if (!text) return null
  return (
    <div className="pointer-events-none fixed top-20 left-1/2 z-[60] -translate-x-1/2 animate-pop rounded-full bg-white/95 px-5 py-2 text-sm font-semibold text-blush-600 shadow-[0_8px_24px_-10px_rgba(190,90,130,.5)] ring-2 ring-blush-100">
      {text}
    </div>
  )
}

export function useToast() {
  const [text, setText] = useState<string | null>(null)
  useEffect(() => {
    if (!text) return
    const t = window.setTimeout(() => setText(null), 2200)
    return () => window.clearTimeout(t)
  }, [text])
  return [text, setText] as const
}
