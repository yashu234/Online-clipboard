import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
  children: ReactNode
}

export function Button({
  variant = 'primary',
  className,
  disabled,
  ...props
}: Props) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-base font-semibold transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60'

  const styles =
    variant === 'primary'
      ? 'bg-[rgb(var(--cd-button-rgb))] text-white shadow-sm hover:brightness-105'
      : 'bg-white/55 text-[rgb(var(--cd-text-rgb))] border border-black/10 hover:bg-white/70'

  return (
    <button
      {...props}
      disabled={disabled}
      className={[base, styles, className].filter(Boolean).join(' ')}
    />
  )
}
