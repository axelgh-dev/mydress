import { TAG_LABEL } from '../data/catalog'
import { CHALLENGES, isUnlocked, type Challenge } from '../game/challenges'
import { sfx } from '../game/sound'
import { useGame } from '../game/store'
import { CoinPill, IconButton, Stars } from './common'

export function Challenges({ onPick, onBack }: { onPick: (c: Challenge) => void; onBack: () => void }) {
  const { p } = useGame()
  return (
    <div className="bg-cozy flex h-full flex-col">
      <header className="safe-top safe-x flex items-center gap-3 pb-3">
        <IconButton label="Volver" onClick={() => { sfx.tap(); onBack() }}>‹</IconButton>
        <h1 className="font-script flex-1 text-2xl text-blush-500 sm:text-3xl">Desafíos de moda</h1>
        <CoinPill coins={p.coins} />
      </header>
      <div className="scroll-y safe-x flex-1 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <p className="mx-auto mb-4 max-w-3xl text-center text-sm text-plum/70">Viste a tu muñeca según el tema, elige un fondo y conquista a los jueces. ¡Gana estrellas para desbloquear nuevos desafíos!</p>
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CHALLENGES.map((c, i) => {
            const open = isUnlocked(i, p.stars)
            const st = p.stars[c.id] ?? 0
            return (
              <button
                key={c.id}
                disabled={!open}
                onClick={() => { sfx.pop(); onPick(c) }}
                className="card-soft group flex animate-fade-up items-center gap-3 p-3 text-left transition hover:-translate-y-0.5 disabled:opacity-60"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-4xl transition group-hover:scale-105" style={{ background: c.color }}>
                  {open ? c.emoji : '🔒'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{c.title}</div>
                  <div className="mt-0.5 flex flex-wrap gap-1">
                    {c.tags.map((t) => <span key={t} className="rounded-full bg-blush-50 px-2 text-[11px] text-blush-600">{TAG_LABEL[t]}</span>)}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <Stars n={st} size={16} />
                    {p.best[c.id] ? <span className="text-xs text-plum/60">Récord {p.best[c.id]}</span> : null}
                    {!open && <span className="text-xs text-plum/60">Gana 1⭐ en el anterior</span>}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
