import { useEffect, useMemo, useRef, useState } from 'react'
import { TAG_LABEL } from '../data/catalog'
import { Doll } from '../doll/Doll'
import { outfitThumb } from '../doll/exportPng'
import { arrivalOutfit, judgeClient, visitInfo, type Visit } from '../game/clients'
import { sfx } from '../game/sound'
import { milestone, sweet } from '../game/sweet'
import type { Outfit } from '../game/state'
import { useGame } from '../game/store'
import { CoinIcon, CoinPill, Confetti, IconButton } from './common'

/** Llega la clienta: se presenta y cuenta qué necesita. */
export function BoutiqueArrive({ visit, onStart, onBack, onBook }: { visit: Visit; onStart: () => void; onBack: () => void; onBook: () => void }) {
  const { p } = useGame()
  const { client, request } = visitInfo(visit)
  const outfit = useMemo(() => arrivalOutfit(client), [client])
  const [talk, setTalk] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => { setTalk(true); sfx.pop() }, 1300)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <div className="bg-cozy relative flex h-full flex-col overflow-hidden">
      <header className="safe-top safe-x relative z-10 flex items-center gap-2 pb-2">
        <IconButton label="Volver" onClick={() => { sfx.tap(); onBack() }}>‹</IconButton>
        <div className="min-w-0 flex-1">
          <h1 className="font-script text-xl text-blush-500 drop-shadow-sm sm:text-2xl">Boutique de Rachi</h1>
          <p className="text-xs font-semibold text-plum/60">💐 {p.boutique.served} clientas atendidas</p>
        </div>
        <IconButton label="Libro de clientas" onClick={() => { sfx.tap(); onBook() }}>📖</IconButton>
        <CoinPill coins={p.coins} />
      </header>

      <main className="safe-x relative z-10 mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col items-center gap-3 pb-[max(1rem,env(safe-area-inset-bottom))] wide:flex-row wide:gap-10 short:gap-5 short:pb-2">
        <div className="relative min-h-0 w-full flex-1 wide:h-full wide:w-auto wide:flex-none wide:basis-[40%] short:basis-[32%]">
          <div className="mx-auto aspect-[2/3] h-full max-h-full overflow-hidden rounded-t-[999px] rounded-b-[2rem] shadow-[0_20px_50px_-20px_rgba(156,45,86,.55)] ring-[6px] ring-white" style={{ background: client.color }}>
            <div className="h-full" style={{ animation: 'walkIn 1.4s cubic-bezier(.22,.8,.3,1) both' }}>
              <Doll outfit={outfit} build={client.build} scene={false} className="h-full" />
            </div>
          </div>
        </div>

        <div className={`card-soft w-full max-w-md p-4 transition-all duration-500 wide:flex-1 short:p-3 ${talk ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}>
          <div className="mb-2 flex items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-2xl" style={{ background: client.color }}>{client.emoji}</div>
            <div className="min-w-0">
              <div className="text-lg leading-tight font-bold">{client.name}</div>
              <div className="text-xs font-semibold text-plum/60">{client.role}</div>
            </div>
          </div>
          <p className="relative rounded-2xl bg-blush-50 px-4 py-3 text-[15px] leading-snug short:py-2 short:text-sm">“{request.text}”</p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 short:mt-2">
            <span className="text-xs font-semibold text-plum/60">Le encanta:</span>
            {request.tags.map((t, i) => (
              <span key={t} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${i === 0 ? 'bg-blush-400 text-white' : 'bg-blush-100 text-blush-700'}`}>{TAG_LABEL[t]}</span>
            ))}
          </div>
          {request.must && <p className="mt-2 text-sm font-semibold text-blush-600">✔️ Quiere {request.must.label}</p>}
          <button className="btn-candy mt-4 w-full py-3 text-lg short:mt-3 short:py-2 short:text-base" onClick={() => { sfx.sparkle(); onStart() }}>
            ¡Manos a la obra! ✂️
          </button>
        </div>
      </main>
    </div>
  )
}

/** La clienta se mira al espejo y califica el trabajo. */
export function BoutiqueResult({ visit, outfit, paid: paidNow, onPaid, onNext, onRetry, onHome }: {
  visit: Visit; outfit: Outfit
  /** lo que ya se pagó en esta visita (si se vuelve a vestir, solo se paga la mejora) */
  paid: { tip: number; xp: number; delivered: boolean }
  onPaid: (p: { tip: number; xp: number; delivered: boolean }) => void
  onNext: () => void; onRetry: () => void; onHome: () => void
}) {
  const { p, update } = useGame()
  const { client } = visitInfo(visit)
  const [verdict] = useState(() => judgeClient(outfit, visit))
  // lo pagado antes de esta entrega (fijo, aunque la app lo actualice al pagar)
  const [paid] = useState(paidNow)
  const [step, setStep] = useState(0) // 0: se mira, 1: reacción, 2: tarjeta
  const applied = useRef(false)
  const r = verdict.rating
  const tipNow = Math.max(0, verdict.tip - paid.tip)
  const xpNow = Math.max(0, Math.round(verdict.score / 2) - paid.xp)
  const happy = r.hearts >= 4

  useEffect(() => {
    const ts = [
      window.setTimeout(() => { setStep(1); if (happy) sfx.fanfare(); else sfx.pop() }, 1100),
      window.setTimeout(() => setStep(2), 2000),
    ]
    return () => ts.forEach((t) => window.clearTimeout(t))
  }, [happy])

  useEffect(() => {
    if (step < 2 || applied.current) return
    applied.current = true
    const wasExcellent = paid.tip >= verdict.tip && paid.delivered
    const newBest = verdict.score > (p.boutique.best[client.id] ?? -1)
    update((s) => ({
      ...s,
      coins: s.coins + tipNow,
      xp: s.xp + xpNow,
      boutique: {
        ...s.boutique,
        visits: { ...s.boutique.visits, [client.id]: (s.boutique.visits[client.id] ?? 0) + (paid.delivered ? 0 : 1) },
        served: s.boutique.served + (paid.delivered ? 0 : 1),
        excellent: s.boutique.excellent + (r.id === 'excelente' && !wasExcellent ? 1 : 0),
        best: { ...s.boutique.best, [client.id]: Math.max(s.boutique.best[client.id] ?? 0, verdict.score) },
      },
    }))
    // foto del mejor look para el libro de clientas
    if (newBest) void outfitThumb(outfit).then((thumb) => update((s) => ({ ...s, boutique: { ...s.boutique, thumbs: { ...s.boutique.thumbs, [client.id]: thumb } } })))
    onPaid({ tip: Math.max(paid.tip, verdict.tip), xp: Math.max(paid.xp, Math.round(verdict.score / 2)), delivered: true })
    if (tipNow) window.setTimeout(() => sfx.coin(), 300)
    for (let i = 0; i < r.hearts; i++) window.setTimeout(() => sfx.star(Math.min(i, 2)), 450 + i * 160)
    if (happy) milestone('firstHappy')
    if (!paid.delivered && p.boutique.served + 1 === 10) milestone('clients10')
    if (happy) sweet('client')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  const skip = () => setStep(2)

  return (
    <div className="bg-cozy relative h-full overflow-hidden" onClick={step < 2 ? skip : undefined}>
      {step >= 2 && happy && <Confetti count={r.id === 'excelente' ? 40 : 24} />}
      <header className="safe-top safe-x absolute top-0 right-0 left-0 z-20 flex items-center justify-between gap-2">
        <div className="min-w-0 truncate rounded-full bg-white/85 px-4 py-1.5 text-sm font-semibold shadow">{client.emoji} {client.name}</div>
        <CoinPill coins={p.coins} />
      </header>

      <div className="safe-top safe-bottom safe-x flex h-full flex-col items-center gap-3 pt-14 wide:flex-row wide:justify-center wide:gap-10 short:gap-5">
        {/* la clienta frente al espejo */}
        <div className="relative min-h-0 w-full flex-1 wide:h-full wide:w-auto wide:flex-none wide:basis-[40%] short:basis-[34%]">
          <div className="relative mx-auto aspect-[2/3] h-full max-h-full overflow-hidden rounded-[2rem] shadow-[0_16px_40px_-16px_rgba(156,45,86,.5)] ring-4 ring-white">
            <Doll outfit={outfit} build={client.build} className="h-full" />
            {step >= 1 && (
              <div className="absolute top-[8%] right-[6%] grid h-16 w-16 animate-pop place-items-center rounded-full bg-white/95 text-4xl shadow-lg ring-4 ring-blush-100 short:h-12 short:w-12 short:text-3xl">{r.emoji}</div>
            )}
          </div>
        </div>

        {step < 2 ? (
          <p className="font-script shrink-0 pb-6 text-2xl text-blush-500 drop-shadow-[0_2px_0_#fff] wide:w-[380px] wide:text-center">{client.name} se mira al espejo…</p>
        ) : (
          <div className="card-soft compact-card scroll-y w-full max-w-md shrink-0 animate-pop p-4 wide:w-[400px] wide:flex-none short:p-3" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <div className="text-3xl font-bold short:text-2xl" style={{ color: r.color }}>{r.label}</div>
              <div className="my-1 flex justify-center gap-1 text-2xl short:text-xl" aria-label={`${r.hearts} de 5 corazones`}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <span key={i} className={i < r.hearts ? 'animate-pop text-blush-400' : 'text-blush-100'} style={{ animationDelay: `${0.3 + i * 0.16}s` }}>♥</span>
                ))}
              </div>
            </div>
            <div className="mt-2 flex items-start gap-2">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-xl" style={{ background: client.color }}>{client.emoji}</div>
              <p className="flex-1 rounded-2xl rounded-tl-sm bg-blush-50 px-3 py-2 text-sm leading-snug">“{verdict.comment}”</p>
            </div>
            {verdict.tips.length > 0 && r.hearts < 5 && (
              <ul className="mt-3 rounded-2xl bg-butter/60 px-4 py-2 text-sm short:mt-2">
                {verdict.tips.map((n) => <li key={n}>💡 {n}</li>)}
              </ul>
            )}
            <div className="mt-3 flex items-center justify-center gap-4 rounded-2xl bg-amber-50 py-2 font-bold text-amber-700 short:mt-2">
              {paid.delivered && !tipNow ? (
                <span className="text-sm font-semibold">Ya te dio su propina por esta visita 💖</span>
              ) : (
                <>
                  <span className="flex items-center gap-1"><CoinIcon /> +{tipNow} {paid.delivered ? 'más' : 'de propina'}</span>
                  <span className="text-blush-500">+{xpNow} XP</span>
                </>
              )}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 short:mt-2">
              <button className="btn-candy white py-2.5" onClick={() => { sfx.tap(); onRetry() }}>Volver a vestirla ↻</button>
              <button className="btn-candy py-2.5" onClick={() => { sfx.pop(); onNext() }}>Siguiente clienta 💐</button>
              <button className="btn-candy white col-span-2 py-2" onClick={() => { sfx.tap(); onHome() }}>Cerrar la boutique</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
