import type { ReactNode } from 'react'

export function Card({
  title,
  subtitle,
  children,
}: {
  title?: string
  subtitle?: string
  children: ReactNode
}) {
  return (
    <section className="cd-card cd-fade-in p-6 sm:p-8">
      {(title || subtitle) && (
        <header className="mb-6">
          {title && (
            <h1 className="text-3xl font-semibold tracking-tight text-[rgb(var(--cd-text-rgb))] sm:text-4xl">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="mt-2 text-base text-[rgb(var(--cd-text-rgb))/0.75]">
              {subtitle}
            </p>
          )}
        </header>
      )}
      {children}
    </section>
  )
}
