export function Spinner({ label }: { label?: string }) {
  return (
    <div className="inline-flex items-center gap-2 text-sm text-[rgb(var(--cd-text-rgb))/0.75]">
      <span
        className="h-4 w-4 animate-spin rounded-full border-2 border-black/15 border-t-black/45"
        aria-hidden="true"
      />
      {label ? <span>{label}</span> : null}
    </div>
  )
}
