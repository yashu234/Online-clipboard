import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { useToast } from '../ui/toast/toastContext'
import { formatCountdown, getSession, type ClipboardSession } from '../store/clipboardStore'

function ClipboardViewInner({ code }: { code: string }) {
  const navigate = useNavigate()
  const { pushToast } = useToast()

  const [session] = useState<ClipboardSession | null>(() => getSession(code))
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const remainingMs = useMemo(() => {
    if (!session) return 0
    return session.expiresAt - nowMs
  }, [session, nowMs])

  const countdown = useMemo(() => formatCountdown(remainingMs), [remainingMs])
  const isExpired = remainingMs <= 0

  async function onCopyAll() {
    if (!session) return
    const fileLines = session.files.map((f) => `- ${f.name}`).join('\n')
    const payload = [session.text?.trim(), fileLines ? `\nFiles:\n${fileLines}` : '']
      .filter(Boolean)
      .join('\n')

    try {
      await navigator.clipboard.writeText(payload)
      pushToast({ type: 'success', message: 'Copied' })
    } catch {
      pushToast({ type: 'error', message: 'Copy failed' })
    }
  }

  if (!session) {
    return (
      <div className="cd-container min-h-screen py-10">
        <Card title="Clipboard not found" subtitle="Code invalid or expired">
          <div className="mt-2">
            <Button onClick={() => navigate('/')}>Go Home</Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="cd-container min-h-screen py-10">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          className="text-sm font-semibold text-[rgb(var(--cd-text-rgb))/0.75] hover:underline"
          onClick={() => navigate('/')}
        >
          ← Home
        </button>

        <div className="rounded-2xl border border-black/10 bg-white/45 px-3 py-2 text-xs font-semibold text-[rgb(var(--cd-text-rgb))/0.75]">
          Expires in {countdown}
        </div>
      </div>

      <Card title="Clipboard View" subtitle={`Code ${session.code}`}>
        <div className="space-y-6">
          <div className="rounded-3xl border border-black/10 bg-white/45 p-5">
            <div className="mb-2 text-sm font-semibold">Text</div>
            <div className="whitespace-pre-wrap break-words text-sm text-[rgb(var(--cd-text-rgb))/0.8]">
              {session.text?.trim() ? session.text : '—'}
            </div>
          </div>

          <div className="rounded-3xl border border-black/10 bg-white/40 p-5">
            <div className="mb-3 text-sm font-semibold">Files</div>
            {session.files.length === 0 ? (
              <div className="text-sm text-[rgb(var(--cd-text-rgb))/0.7]">—</div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {session.files.map((file) => {
                  const isImage = file.type.startsWith('image/')
                  return (
                    <div
                      key={file.id}
                      className="rounded-2xl border border-black/10 bg-white/55 p-3"
                    >
                      {isImage ? (
                        <img
                          src={file.dataUrl}
                          alt={file.name}
                          className="h-40 w-full rounded-2xl object-cover"
                        />
                      ) : (
                        <div className="flex h-40 items-center justify-center rounded-2xl bg-[rgb(var(--cd-accent-rgb))/0.45] text-sm font-bold">
                          FILE
                        </div>
                      )}
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">
                            {file.name}
                          </div>
                          <div className="text-xs text-[rgb(var(--cd-text-rgb))/0.65]">
                            {Math.round(file.size / 1024)} KB
                          </div>
                        </div>
                        <a
                          className="shrink-0 rounded-xl border border-black/10 bg-white/60 px-3 py-2 text-xs font-semibold hover:bg-white/75"
                          href={file.dataUrl}
                          download={file.name}
                        >
                          Download
                        </a>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button onClick={onCopyAll} disabled={isExpired}>
              Copy All
            </Button>
            {isExpired ? (
              <div className="text-sm font-semibold text-red-700">
                Clipboard expired
              </div>
            ) : null}
          </div>
        </div>
      </Card>
    </div>
  )
}

export function ClipboardViewPage() {
  const { code = '' } = useParams()
  return <ClipboardViewInner key={code} code={code} />
}
