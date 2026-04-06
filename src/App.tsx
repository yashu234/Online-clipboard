import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { CreateClipboardPage } from './pages/CreateClipboardPage'
import { JoinClipboardPage } from './pages/JoinClipboardPage'
import { ClipboardViewPage } from './pages/ClipboardViewPage'
import { startClipboardCleanupLoop } from './store/clipboardStore'

export default function App() {
  useEffect(() => {
    const stop = startClipboardCleanupLoop()
    return () => stop()
  }, [])

  return (
    <div className="cd-shell">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/create" element={<CreateClipboardPage />} />
        <Route path="/join" element={<JoinClipboardPage />} />
        <Route path="/view/:code" element={<ClipboardViewPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
