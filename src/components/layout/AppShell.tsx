import type { ReactNode } from 'react'

interface AppShellProps {
  header: ReactNode
  left: ReactNode
  center: ReactNode
  right: ReactNode
}

export function AppShell({ header, left, center, right }: AppShellProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateRows: 'auto 1fr',
        height: '100vh',
        background: '#0d1117',
      }}
    >
      {header}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 380px', minHeight: 0 }}>
        <aside style={{ borderRight: '1px solid #30363d', minHeight: 0, overflow: 'hidden' }}>{left}</aside>
        <main style={{ display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0, position: 'relative' }}>{center}</main>
        <aside style={{ borderLeft: '1px solid #30363d', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>{right}</aside>
      </div>
    </div>
  )
}
