import type { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'neutral'
  title?: string
}

const COLORS: Record<string, { bg: string; fg: string; border: string }> = {
  blue:    { bg: '#0d2d6e', fg: '#79c0ff', border: '#1f6feb' },
  green:   { bg: '#0b3d20', fg: '#7ee787', border: '#238636' },
  orange:  { bg: '#3d240f', fg: '#ffb484', border: '#f0883e' },
  purple:  { bg: '#2e1f4a', fg: '#d9baff', border: '#bc8cff' },
  neutral: { bg: '#21262d', fg: '#8b949e', border: '#30363d' },
}

export function Badge({ children, color = 'neutral', title }: BadgeProps) {
  const c = COLORS[color]
  return (
    <span
      title={title}
      className="mono"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '1px 6px',
        fontSize: 11,
        lineHeight: '16px',
        borderRadius: 3,
        background: c.bg,
        color: c.fg,
        border: `1px solid ${c.border}`,
        letterSpacing: '0.03em',
        fontWeight: 500,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}
