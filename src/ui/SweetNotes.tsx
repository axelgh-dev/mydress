import { useEffect, useRef, useState } from 'react'
import { sfx } from '../game/sound'
import { onSweet, type SweetNote } from '../game/sweet'

const SHOW_MS = 4200

/** Burbujita discreta arriba al centro: aparece, se queda un ratito y se va sola (o con un toque). */
export function SweetNotes() {
  const [note, setNote] = useState<SweetNote | null>(null)
  const [leaving, setLeaving] = useState(false)
  const queue = useRef<SweetNote[]>([])
  const busy = useRef(false)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const next = () => {
      const n = queue.current.shift()
      if (!n) { busy.current = false; return }
      busy.current = true
      setLeaving(false)
      setNote(n)
      sfx.sweet()
      timers.current.push(window.setTimeout(() => close(), n.special ? SHOW_MS + 1200 : SHOW_MS))
    }
    const close = () => {
      timers.current.forEach(clearTimeout)
      timers.current = []
      setLeaving(true)
      timers.current.push(window.setTimeout(() => { setNote(null); timers.current.push(window.setTimeout(next, 700)) }, 380))
    }
    closeRef.current = close
    const off = onSweet((n) => {
      queue.current.push(n)
      if (!busy.current) next()
    })
    return () => { off(); timers.current.forEach(clearTimeout) }
  }, [])
  const closeRef = useRef<() => void>(() => {})

  if (!note) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+4.25rem)] z-[70] flex justify-center px-4" aria-live="polite">
      <button
        key={note.id}
        onClick={(e) => { e.stopPropagation(); closeRef.current() }}
        className={`pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-full py-2 pr-4 pl-2 text-left text-sm font-semibold text-plum shadow-[0_10px_30px_-12px_rgba(190,90,130,.55)] backdrop-blur-sm transition-all duration-[380ms] ease-out ${
          note.special ? 'bg-gradient-to-r from-white/95 via-blush-50/95 to-[#f3eefc]/95 ring-2 ring-blush-200' : 'bg-white/92 ring-2 ring-blush-100'
        } ${leaving ? '-translate-y-3 scale-95 opacity-0' : ''}`}
        style={{ animation: leaving ? undefined : 'sweetIn .6s cubic-bezier(.22,.8,.3,1) both' }}
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blush-100 text-lg" style={{ animation: 'sweetBob 2.4s ease-in-out infinite' }}>
          {note.emoji}
        </span>
        <span className="leading-snug">
          {note.special && <span className="block text-[10px] font-bold tracking-widest text-blush-400 uppercase">✨ sorpresa</span>}
          {note.text} {note.emoji}
        </span>
      </button>
    </div>
  )
}
