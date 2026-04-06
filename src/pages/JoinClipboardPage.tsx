import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Spinner } from '../components/Spinner'
import { useToast } from '../ui/toast/toastContext'
import { getSession } from '../store/clipboardStore'

export function JoinClipboardPage() {
  const navigate = useNavigate()
  const { pushToast } = useToast()

  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const isValidCode = useMemo(() => /^\d{4}$/.test(code), [code])

  async function onFetch() {
    setError(null)
    if (!isValidCode) {
      setError('Enter a valid 4-digit code.')
      return
    }

    setIsLoading(true)
    try {
      await new Promise((r) => window.setTimeout(r, 450))
      const session = getSession(code)
      if (!session) {
        setError('Code invalid or clipboard expired.')
        pushToast({ type: 'error', message: 'Clipboard not found' })
        return
      }
      navigate(`/view/${code}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="cd-container min-h-screen py-10">
      <div className="mb-6 flex items-center justify-between">
        <button
          className="text-sm font-semibold text-[rgb(var(--cd-text-rgb))/0.75] hover:underline"
          onClick={() => navigate('/')}
        >
          ← Home
        </button>
      </div>

      <Card title="Join Clipboard" subtitle="Enter the 4-digit code">
        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">Code</label>
            <input
              className="cd-input text-center text-2xl font-bold tracking-[0.25em]"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="0000"
              value={code}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 4)
                setCode(digits)
              }}
            />
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-600/25 bg-red-50/70 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button onClick={onFetch} disabled={isLoading}>
              {isLoading ? 'Fetching…' : 'Fetch Clipboard'}
            </Button>
            {isLoading ? <Spinner label="Looking up code" /> : null}
          </div>
        </div>
      </Card>
    </div>
  )
}
