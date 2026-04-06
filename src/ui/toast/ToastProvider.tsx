import {
  type ReactNode,
  useCallback,
  useMemo,
  useState,
} from 'react'
import { ToastContext, type Toast } from './toastContext'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const pushToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = crypto.randomUUID()
    setToasts((prev) => [...prev, { ...toast, id }])

    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 2600)
  }, [])

  const value = useMemo(() => ({ pushToast }), [pushToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="cd-pop pointer-events-auto rounded-2xl border border-black/10 bg-white/70 px-4 py-3 shadow-sm backdrop-blur"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-start gap-3">
              <div
                className={
                  'mt-1 h-2.5 w-2.5 shrink-0 rounded-full ' +
                  (toast.type === 'success'
                    ? 'bg-[rgb(var(--cd-button-rgb))]'
                    : toast.type === 'error'
                      ? 'bg-red-600'
                      : 'bg-[rgb(var(--cd-accent-rgb))]')
                }
              />
              <div className="text-sm font-medium text-[rgb(var(--cd-text-rgb))]">
                {toast.message}
              </div>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
