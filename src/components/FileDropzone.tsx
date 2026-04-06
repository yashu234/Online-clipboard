import { useCallback, useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'

export function FileDropzone({
  files,
  onFilesAdded,
}: {
  files: File[]
  onFilesAdded: (files: File[]) => void
}) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const onPick = useCallback(() => {
    inputRef.current?.click()
  }, [])

  const onInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const picked = Array.from(e.target.files ?? [])
      if (picked.length) onFilesAdded(picked)
      e.target.value = ''
    },
    [onFilesAdded],
  )

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const dropped = Array.from(e.dataTransfer.files ?? [])
      if (dropped.length) onFilesAdded(dropped)
    },
    [onFilesAdded],
  )

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const onDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const previews = useMemo(() => {
    return files.map((file) => {
      const isImage = file.type.startsWith('image/')
      const url = isImage ? URL.createObjectURL(file) : null
      return { file, isImage, url }
    })
  }, [files])

  return (
    <div className="space-y-4">
      <div
        className={
          'rounded-3xl border border-dashed px-5 py-6 transition ' +
          (isDragging
            ? 'border-[rgb(var(--cd-button-rgb))] bg-white/55'
            : 'border-black/15 bg-white/35 hover:bg-white/45')
        }
        onClick={onPick}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        role="button"
        tabIndex={0}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={onInputChange}
        />
        <div className="text-center">
          <div className="text-base font-semibold">Drag & drop files here</div>
          <div className="mt-1 text-sm text-[rgb(var(--cd-text-rgb))/0.75]">
            or click to browse (images and files)
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="rounded-3xl border border-black/10 bg-white/40 p-4">
          <div className="mb-3 text-sm font-semibold">Selected files</div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {previews.map(({ file, isImage, url }) => (
              <div
                key={`${file.name}-${file.size}-${file.lastModified}`}
                className="flex items-center gap-3 rounded-2xl border border-black/10 bg-white/55 p-3"
              >
                {isImage && url ? (
                  <img
                    src={url}
                    alt={file.name}
                    className="h-12 w-12 rounded-xl object-cover"
                    onLoad={() => URL.revokeObjectURL(url)}
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[rgb(var(--cd-accent-rgb))/0.5] text-sm font-bold">
                    FILE
                  </div>
                )}
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {file.name}
                  </div>
                  <div className="text-xs text-[rgb(var(--cd-text-rgb))/0.7]">
                    {Math.round(file.size / 1024)} KB
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
