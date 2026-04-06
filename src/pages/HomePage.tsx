import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'

export function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="cd-container flex min-h-screen items-center py-10">
      <div className="w-full">
        <Card
          title="ClipDrop"
          subtitle="Share anything instantly across devices"
        >
          <div className="space-y-6">
            <div className="rounded-3xl border border-black/5 bg-white/35 p-5 text-sm text-[rgb(var(--cd-text-rgb))/0.75]">
              Use a 4-digit code to share text and files.
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Button onClick={() => navigate('/create')}>Create Clipboard</Button>
              <Button variant="secondary" onClick={() => navigate('/join')}>
                Join Clipboard
              </Button>
            </div>
          </div>
        </Card>

        <div className="mt-4 text-center text-xs text-[rgb(var(--cd-text-rgb))/0.65]">
          Data auto-deletes in ~15 minutes
        </div>
      </div>
    </div>
  )
}
