// Copia de seguridad: guarda todo el progreso en un archivo y lo restaura después
// (por si se borran los datos del navegador o se cambia de teléfono).
import { progressFrom, type Progress } from './state'

const APP = 'armario-rachi'
const SWEET_KEY = 'armario-rachi-sweet'

interface BackupFile { app: string; version: 1; date: string; progress: Progress; sweet?: unknown }

export function downloadBackup(p: Progress) {
  let sweet: unknown
  try { sweet = JSON.parse(localStorage.getItem(SWEET_KEY) || 'null') } catch { sweet = null }
  const data: BackupFile = { app: APP, version: 1, date: new Date().toISOString(), progress: p, sweet }
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
  const d = new Date()
  const name = `armario-rachi-copia-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export type ParsedBackup = { ok: true; progress: Progress; sweet: unknown; date: Date } | { ok: false; error: string }

export function parseBackup(text: string): ParsedBackup {
  let data: Partial<BackupFile>
  try { data = JSON.parse(text) } catch { return { ok: false, error: 'Ese archivo no es una copia del armario.' } }
  if (data?.app !== APP || !data.progress || typeof data.progress !== 'object') return { ok: false, error: 'Ese archivo no es una copia del armario.' }
  const date = new Date(data.date ?? '')
  return { ok: true, progress: progressFrom(data.progress), sweet: data.sweet ?? null, date: isNaN(+date) ? new Date() : date }
}

export function restoreSweet(sweet: unknown) {
  try {
    if (sweet && typeof sweet === 'object') localStorage.setItem(SWEET_KEY, JSON.stringify(sweet))
  } catch { /* sin espacio */ }
}
