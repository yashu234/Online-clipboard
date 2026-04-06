export type StoredFile = {
  id: string
  name: string
  type: string
  size: number
  dataUrl: string
}

export type ClipboardSession = {
  code: string
  text: string
  files: StoredFile[]
  createdAt: number
  expiresAt: number
}

const STORAGE_KEY = 'clipdrop:sessions'
const EXPIRY_MS = 15 * 60 * 1000

function now() {
  return Date.now()
}

function safeJsonParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

function readAll(): Record<string, ClipboardSession> {
  return safeJsonParse<Record<string, ClipboardSession>>(
    localStorage.getItem(STORAGE_KEY),
    {},
  )
}

function writeAll(sessions: Record<string, ClipboardSession>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
}

export function cleanupExpiredSessions(): number {
  const sessions = readAll()
  const before = Object.keys(sessions).length
  const t = now()

  for (const code of Object.keys(sessions)) {
    if (sessions[code].expiresAt <= t) {
      delete sessions[code]
    }
  }

  const after = Object.keys(sessions).length
  if (after !== before) writeAll(sessions)
  return before - after
}

export function startClipboardCleanupLoop(): () => void {
  cleanupExpiredSessions()
  const id = window.setInterval(() => {
    cleanupExpiredSessions()
  }, 60_000)

  return () => window.clearInterval(id)
}

function random4DigitCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000))
}

export function createEmptySession(): ClipboardSession {
  const sessions = readAll()

  let code = random4DigitCode()
  for (let i = 0; i < 25 && sessions[code]; i++) {
    code = random4DigitCode()
  }

  if (sessions[code]) {
    // Extremely unlikely; fall back to last try.
    code = random4DigitCode()
  }

  const createdAt = now()
  const session: ClipboardSession = {
    code,
    text: '',
    files: [],
    createdAt,
    expiresAt: createdAt + EXPIRY_MS,
  }

  sessions[code] = session
  writeAll(sessions)
  return session
}

export function getSession(code: string): ClipboardSession | null {
  cleanupExpiredSessions()
  const sessions = readAll()
  const session = sessions[code]
  if (!session) return null
  if (session.expiresAt <= now()) {
    delete sessions[code]
    writeAll(sessions)
    return null
  }
  return session
}

export function updateSessionContent(
  code: string,
  patch: Pick<ClipboardSession, 'text' | 'files'>,
): ClipboardSession | null {
  const sessions = readAll()
  const existing = sessions[code]
  if (!existing) return null
  if (existing.expiresAt <= now()) {
    delete sessions[code]
    writeAll(sessions)
    return null
  }

  const updated: ClipboardSession = {
    ...existing,
    text: patch.text,
    files: patch.files,
  }

  sessions[code] = updated
  writeAll(sessions)
  return updated
}

export async function fileToDataUrl(file: File): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

export async function encodeFiles(files: File[]): Promise<StoredFile[]> {
  const encoded: StoredFile[] = []

  for (const file of files) {
    const dataUrl = await fileToDataUrl(file)
    encoded.push({
      id: crypto.randomUUID(),
      name: file.name,
      type: file.type || 'application/octet-stream',
      size: file.size,
      dataUrl,
    })
  }

  return encoded
}

export function formatCountdown(remainingMs: number): string {
  const clamped = Math.max(0, remainingMs)
  const totalSeconds = Math.floor(clamped / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
