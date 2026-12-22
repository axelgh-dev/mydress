import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { loadProgress, saveProgress, type Progress } from './state'
import { audioUnlocked, setMusic, setSoundEnabled } from './sound'

type Updater = (fn: (p: Progress) => Progress) => void
const Ctx = createContext<{ p: Progress; update: Updater } | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Progress>(() => loadProgress())
  const timer = useRef<number | null>(null)

  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current)
    // guarda sin estorbar las animaciones: espera una pausa y un momento libre
    timer.current = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(() => saveProgress(p), { timeout: 1500 })
      else saveProgress(p)
    }, 600)
  }, [p])

  useEffect(() => { setSoundEnabled(p.sound) }, [p.sound])

  // la música requiere un gesto del usuario: se activa en el primer toque
  useEffect(() => {
    if (!p.music) { setMusic(false); return }
    if (audioUnlocked()) { setMusic(true); return }
    const start = () => { setMusic(true); window.removeEventListener('pointerdown', start) }
    window.addEventListener('pointerdown', start)
    return () => window.removeEventListener('pointerdown', start)
  }, [p.music])

  // guarda al cerrar o cambiar de pestaña
  useEffect(() => {
    const flush = () => saveProgress(p)
    window.addEventListener('pagehide', flush)
    return () => window.removeEventListener('pagehide', flush)
  }, [p])

  return <Ctx.Provider value={{ p, update: setP }}>{children}</Ctx.Provider>
}

export function useGame() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useGame fuera de GameProvider')
  return c
}
