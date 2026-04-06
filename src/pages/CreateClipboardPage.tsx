import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { FileDropzone } from '../components/FileDropzone'
import { Spinner } from '../components/Spinner'
import { useToast } from '../ui/toast/toastContext'
import {
  createEmptySession,
  encodeFiles,
  updateSessionContent,
} from '../store/clipboardStore'

export function CreateClipboardPage() {
  const navigate = useNavigate()
  const { pushToast } = useToast()

  const [code, setCode] = useState<string>('')
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    const session = createEmptySession()
    setCode(session.code)
  }, [])

  const canShare = useMemo(() => {
    return Boolean(code) && (text.trim().length > 0 || files.length > 0)
  }, [code, text, files.length])

  async function onCopyCode() {
    try {
      await navigator.clipboard.writeText(code)
      pushToast({ type: 'success', message: 'Code copied' })
    } catch {
      pushToast({ type: 'error', message: 'Could not copy code' })
    }
  }

  async function onUploadAndShare() {
    if (!code) return
    if (!canShare) {
      pushToast({ type: 'info', message: 'Add text or files first' })
      return
    }

    setIsUploading(true)
    try {
      const encoded = await encodeFiles(files)
      const updated = updateSessionContent(code, { text: text.trim(), files: encoded })
      if (!updated) {
        pushToast({ type: 'error', message: 'Session expired. Create again.' })
        navigate('/')
        return
      }

      pushToast({ type: 'success', message: 'Uploaded & shared' })
      navigate(`/view/${code}`)
    } catch {
      pushToast({ type: 'error', message: 'Upload failed' })
    } finally {
      setIsUploading(false)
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
        <div className="text-xs text-[rgb(var(--cd-text-rgb))/0.65]">
          Auto-deletes in 15 minutes
        </div>
      </div>

      <Card title="Create Clipboard" subtitle="Share text, images, and files">
        <div className="space-y-6">
          <div className="rounded-3xl border border-black/10 bg-white/45 p-5 text-center">
            <div className="text-xs font-semibold tracking-widest text-[rgb(var(--cd-text-rgb))/0.7]">
              YOUR CODE
            </div>
            <div className="mt-2 text-5xl font-bold tracking-[0.35em] text-[rgb(var(--cd-text-rgb))] sm:text-6xl">
              {code || '----'}
            </div>
            <div className="mt-4 flex justify-center">
              <Button variant="secondary" onClick={onCopyCode}>
                Copy code
              </Button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">Text</label>
            <textarea
              className="cd-input min-h-[140px] resize-none"
              placeholder="Paste text here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">Files</label>
            <FileDropzone
              files={files}
              onFilesAdded={(added) => setFiles((prev) => [...prev, ...added])}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button onClick={onUploadAndShare} disabled={isUploading}>
              {isUploading ? 'Uploading…' : 'Upload & Share'}
            </Button>
            {isUploading ? <Spinner label="Encoding files" /> : null}
          </div>

          <div className="text-xs text-[rgb(var(--cd-text-rgb))/0.65]">
            Auto-deletes in 15 minutes
          </div>
        </div>
      </Card>
    </div>
  )
}
