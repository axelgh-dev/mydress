import { useEffect, useState } from 'react'
import type { Challenge } from './game/challenges'
import { DEFAULT_OUTFIT, PLAYER_NAME, type Outfit } from './game/state'
import { GameProvider, useGame } from './game/store'
import { sfx } from './game/sound'
import { warmup } from './game/warmup'
import { asChallenge, fittingOutfit, nextVisit, visitInfo, type Visit } from './game/clients'
import { BoutiqueArrive, BoutiqueResult } from './ui/Boutique'
import { ClientBook } from './ui/ClientBook'
import { milestone, sweet } from './game/sweet'
import { SweetNotes } from './ui/SweetNotes'
import { letterUnlocked, LetterView } from './ui/Letter'
import { Challenges } from './ui/Challenges'
import { Closet } from './ui/Closet'
import { Modal } from './ui/common'
import { Home } from './ui/Home'
import { Runway } from './ui/Runway'
import { Studio } from './ui/Studio'

type Screen =
  | { name: 'home' }
  | { name: 'free' }
  | { name: 'challenges' }
  | { name: 'challenge'; ch: Challenge }
  | { name: 'runway'; ch: Challenge; run: number }
  | { name: 'closet' }
  | { name: 'boutique' }
  | { name: 'clientBook' }
  | { name: 'boutiqueStudio' }
  | { name: 'boutiqueResult'; run: number }

function challengeStart(base: Outfit): Outfit {
  // misma muñeca (cabello, rostro, piel) con ropa básica
  return { ...structuredClone(base), equipped: structuredClone(DEFAULT_OUTFIT.equipped), tints: {}, scene: 'liso' }
}

function Game() {
  const { p, update } = useGame()
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const [chOutfit, setChOutfit] = useState<Outfit | null>(null)
  const go = (s: Screen) => setScreen(s)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    warmup(p.outfit)
    const h = new Date().getHours()
    if (h >= 0 && h < 5) milestone('night')
    else sweet('hello')
  }, [])

  // boutique
  const [visit, setVisit] = useState<Visit>(() => nextVisit())
  const [clientOutfit, setClientOutfit] = useState<Outfit | null>(null)
  const [paid, setPaid] = useState({ tip: 0, xp: 0, delivered: false })
  const openBoutique = (fresh: boolean) => {
    if (fresh) { setVisit((v) => nextVisit(v)); setPaid({ tip: 0, xp: 0, delivered: false }); setClientOutfit(null) }
    go({ name: 'boutique' })
  }
  const vi = visitInfo(visit)

  // carta secreta: aparece sola en el menú la primera vez que se desbloquea
  const [letterOpen, setLetterOpen] = useState(false)
  const letterDue = !p.letterRead && letterUnlocked(p) && screen.name === 'home'
  useEffect(() => {
    if (!letterDue) return
    const t = window.setTimeout(() => setLetterOpen(true), 1200)
    return () => window.clearTimeout(t)
  }, [letterDue])

  const startChallenge = (ch: Challenge) => {
    setChOutfit(challengeStart(p.outfit))
    go({ name: 'challenge', ch })
  }

  return (
    <div className="h-full">
      <SweetNotes />
      {letterOpen && <LetterView surprise onClose={() => { setLetterOpen(false); update((s) => ({ ...s, letterRead: true })) }} />}
      {screen.name === 'home' && (
        <Home onChallenges={() => go({ name: 'challenges' })} onBoutique={() => openBoutique(paid.delivered)} onFree={() => go({ name: 'free' })} onCloset={() => go({ name: 'closet' })} />
      )}
      {screen.name === 'free' && (
        <Studio outfit={p.outfit} setOutfit={(o) => update((s) => ({ ...s, outfit: o }))} onBack={() => go({ name: 'home' })} />
      )}
      {screen.name === 'challenges' && <Challenges onPick={startChallenge} onBack={() => go({ name: 'home' })} />}
      {screen.name === 'challenge' && chOutfit && (
        <Studio
          key={screen.ch.id}
          outfit={chOutfit}
          setOutfit={setChOutfit}
          challenge={screen.ch}
          onBack={() => go({ name: 'challenges' })}
          onDone={() => go({ name: 'runway', ch: screen.ch, run: Date.now() })}
        />
      )}
      {screen.name === 'runway' && chOutfit && (
        <Runway
          key={`${screen.ch.id}-${screen.run}`}
          outfit={chOutfit}
          challenge={screen.ch}
          onRetry={() => go({ name: 'challenge', ch: screen.ch })}
          onNext={startChallenge}
          onHome={() => go({ name: 'challenges' })}
        />
      )}
      {screen.name === 'boutique' && (
        <BoutiqueArrive
          key={`${visit.client}-${visit.request}`}
          visit={visit}
          onBack={() => go({ name: 'home' })}
          onBook={() => go({ name: 'clientBook' })}
          onStart={() => { if (!clientOutfit) setClientOutfit(fittingOutfit(vi.client)); go({ name: 'boutiqueStudio' }) }}
        />
      )}
      {screen.name === 'clientBook' && <ClientBook onBack={() => go({ name: 'boutique' })} />}
      {screen.name === 'boutiqueStudio' && clientOutfit && (
        <Studio
          key={`${visit.client}-${visit.request}`}
          outfit={clientOutfit}
          setOutfit={setClientOutfit}
          challenge={asChallenge(visit)}
          locked={vi.client.traits}
          lockIdentity
          build={vi.client.build}
          doneLabel="Entregar look 💝"
          onBack={() => go({ name: 'boutique' })}
          onDone={() => go({ name: 'boutiqueResult', run: Date.now() })}
        />
      )}
      {screen.name === 'boutiqueResult' && clientOutfit && (
        <BoutiqueResult
          key={screen.run}
          visit={visit}
          outfit={clientOutfit}
          paid={paid}
          onPaid={setPaid}
          onRetry={() => go({ name: 'boutiqueStudio' })}
          onNext={() => openBoutique(true)}
          onHome={() => go({ name: 'home' })}
        />
      )}
      {screen.name === 'closet' && <Closet onBack={() => go({ name: 'home' })} onWear={() => go({ name: 'free' })} />}

      <Modal open={!p.seenIntro}>
        <div className="text-center">
          <div className="mx-auto mb-2 animate-float text-6xl">🎀</div>
          <h2 className="font-script text-3xl text-blush-500">¡Bienvenida, {PLAYER_NAME}!</h2>
          <p className="my-3 text-plum/80">Este armario es todo tuyo. Viste a tu muñeca, cambia su peinado y maquillaje, y participa en desafíos de moda para ganar monedas y desbloquear prendas mágicas.</p>
          <ul className="mb-4 space-y-1 text-left text-sm text-plum/80">
            <li>👗 <b>Estilo libre</b>: crea sin límites y guarda tus looks.</li>
            <li>👑 <b>Desafíos</b>: sigue el tema y conquista a los jueces.</li>
            <li>💐 <b>Boutique</b>: viste a tus clientas como te lo pidan.</li>
            <li>🎨 Toca una prenda puesta para elegir su <b>color</b>.</li>
            <li>🎁 Vuelve cada día por tu regalo.</li>
          </ul>
          <button className="btn-candy w-full py-3 text-lg" onClick={() => { sfx.sparkle(); update((s) => ({ ...s, seenIntro: true })) }}>¡A jugar! 💖</button>
        </div>
      </Modal>
    </div>
  )
}

export default function App() {
  return (
    <GameProvider>
      <Game />
    </GameProvider>
  )
}
