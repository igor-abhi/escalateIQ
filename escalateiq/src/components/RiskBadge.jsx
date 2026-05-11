import clsx from 'clsx'

export default function RiskBadge({ level, size = "sm", pulse = false }) {
  const dotColors = {
    CRITICAL: "bg-brand-red",
    HIGH: "bg-brand-orange",
    MEDIUM: "bg-brand-amber",
    LOW: "bg-brand-teal",
  }

  const badgeClasses = {
    CRITICAL: "badge-critical",
    HIGH: "badge-high",
    MEDIUM: "badge-medium",
    LOW: "badge-low",
  }

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  }

  return (
    <span className={clsx("inline-flex items-center gap-1.5 rounded-full font-semibold", badgeClasses[level], sizeClasses[size])}>
      <span
        className={clsx(
          "w-1.5 h-1.5 rounded-full",
          dotColors[level],
          (pulse || level === "CRITICAL") && "animate-pulse"
        )}
      />
      {level}
    </span>
  )
}
