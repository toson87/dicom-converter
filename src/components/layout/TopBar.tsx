interface TopBarProps {
  studyCount: number
  instanceCount: number
}

export function TopBar({ studyCount, instanceCount }: TopBarProps) {
  return (
    <header
      style={{
        height: 48,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 18px',
        background: '#010409',
        borderBottom: '1px solid #30363d',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: '#0d1117',
            display: 'grid',
            placeItems: 'center',
            border: '1px solid #30363d',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 32 32" fill="none">
            <rect x="4" y="4" width="24" height="24" rx="2" stroke="#1f6feb" strokeWidth="2"/>
            <path d="M10 16h12M16 10v12" stroke="#58a6ff" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 500, letterSpacing: '-0.005em' }}>
            DICOM → NIfTI Converter
          </div>
          <div className="mono" style={{ fontSize: 16, color: '#8b949e', marginTop: -1 }}>
            Client-side · dcm2niix WASM
          </div>
        </div>
      </div>

      <div className="mono" style={{ fontSize: 15, color: '#8b949e', display: 'flex', gap: 20 }}>
        {studyCount > 0 && (
          <>
            <span>{studyCount} {studyCount === 1 ? 'study' : 'studies'}</span>
            <span>·</span>
            <span>{instanceCount} instances</span>
          </>
        )}
      </div>
    </header>
  )
}
