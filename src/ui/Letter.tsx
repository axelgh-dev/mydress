import { useState } from 'react'
import { LETTER } from '../data/letter'
import { sfx } from '../game/sound'
import type { Progress } from '../game/state'
import { Confetti } from './common'

export function letterUnlocked(p: Progress) {
  const stars = Object.values(p.stars).reduce((a, b) => a + b, 0)
  return stars >= LETTER.unlock.stars || p.boutique.excellent >= LETTER.unlock.happyClients
}

/** Sobre que se abre y deja ver la carta. `surprise`: la primera vez (con sobre cerrado y confeti). */
export function LetterView({ surprise, onClose }: { surprise: boolean; onClose: () => void }) {
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'open'>(surprise ? 'sealed' : 'open')
  const open = () => {
    if (phase !== 'sealed') return
    sfx.sparkle()
    setPhase('opening')
    window.setTimeout(() => { setPhase('open'); sfx.fanfare() }, 900)
  }

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-plum/35 p-4 backdrop-blur-sm" style={{ animation: 'fadeIn .35s ease-out both' }}>
      {phase === 'open' && surprise && <Confetti count={36} />}
      {phase !== 'open' ? (
        <button onClick={open} className="flex flex-col items-center gap-4 text-center" aria-label="Abrir la carta">
          <p className="font-script animate-fade-up text-3xl text-white drop-shadow-[0_2px_10px_rgba(233,124,162,.9)]">Tienes una carta 💌</p>
          <div className="relative h-[180px] w-[260px]" style={{ perspective: 800 }}>
            {/* cuerpo del sobre */}
            <div className="absolute inset-0 rounded-2xl bg-[#fde3ec] shadow-[0_18px_40px_-14px_rgba(156,45,86,.6)] ring-4 ring-white" />
            {/* carta asomándose */}
            <div className="absolute inset-x-5 top-3 bottom-6 rounded-xl bg-white transition-transform duration-700 ease-out" style={{ transform: phase === 'opening' ? 'translateY(-70px)' : 'translateY(0)' }}>
              <div className="mx-4 mt-4 space-y-2">{[80, 92, 70].map((w) => <div key={w} className="h-1.5 rounded-full bg-blush-100" style={{ width: `${w}%` }} />)}</div>
            </div>
            {/* solapas de los lados y de abajo */}
            <svg viewBox="0 0 260 180" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
              <path d="M4 8 L122 98 Q130 104 122 110 L4 174 Z" fill="#fad3e2" />
              <path d="M256 8 L138 98 Q130 104 138 110 L256 174 Z" fill="#fad3e2" />
              <path d="M8 178 L122 104 Q130 98 138 104 L252 178 Z" fill="#f7c4d7" />
            </svg>
            <div className="absolute inset-x-0 top-0 h-[60%] origin-top transition-transform duration-700 ease-out" style={{ transform: phase === 'opening' ? 'rotateX(180deg)' : 'rotateX(0)', transformStyle: 'preserve-3d' }}>
              <svg viewBox="0 0 260 108" className="h-full w-full drop-shadow-sm" preserveAspectRatio="none"><path d="M6 0 H254 Q260 0 256 6 L136 102 Q130 108 124 102 L4 6 Q0 0 6 0Z" fill="#f6b8cf" /></svg>
            </div>
            {/* sello */}
            <div className={`absolute top-[46%] left-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-blush-500 text-2xl text-white shadow-md ring-4 ring-white transition-opacity duration-300 ${phase === 'opening' ? 'opacity-0' : 'animate-wiggle'}`} style={{ animationIterationCount: 'infinite', animationDuration: '2.4s' }}>♥</div>
          </div>
          <p className="text-sm font-semibold text-white drop-shadow">toca el sobre para abrirlo</p>
        </button>
      ) : (
        <div className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col overflow-hidden rounded-[2rem] bg-[#fffaf6] shadow-[0_24px_60px_-20px_rgba(156,45,86,.6)] ring-4 ring-white" style={{ animation: 'fadeUp .7s cubic-bezier(.22,.8,.3,1) both' }}>
          <div className="scroll-y min-h-0 flex-1 px-6 pt-6 pb-4" style={{ backgroundImage: 'radial-gradient(#f7dbe6 1px, transparent 1.2px)', backgroundSize: '18px 18px' }}>
            <div className="mb-3 text-center text-3xl">💌</div>
            <h2 className="font-script mb-3 text-center text-3xl leading-tight text-blush-500">{LETTER.title}</h2>
            {LETTER.paragraphs.map((t, i) => (
              <p key={i} className="mb-3 text-[16px] leading-7 text-plum/90">{t}</p>
            ))}
            <p className="font-script mt-4 text-right text-2xl text-blush-500">{LETTER.signature} ♥</p>
          </div>
          <div className="shrink-0 border-t-2 border-blush-50 bg-white/80 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <button className="btn-candy w-full py-3 text-lg" onClick={() => { sfx.pop(); onClose() }}>Guardar en mi corazón 💖</button>
          </div>
        </div>
      )}
    </div>
  )
}
