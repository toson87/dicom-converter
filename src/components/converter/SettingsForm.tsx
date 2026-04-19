import type { ConvertOptions } from '../../types/conversion'

interface SettingsFormProps {
  options: ConvertOptions
  onChange: (options: ConvertOptions) => void
}

const TOKENS = [
  { token: '%n', desc: 'patient name' },
  { token: '%i', desc: 'patient ID' },
  { token: '%x', desc: 'study ID' },
  { token: '%U', desc: 'study description' },
  { token: '%t', desc: 'acquisition time' },
  { token: '%s', desc: 'series number' },
  { token: '%d', desc: 'series description' },
  { token: '%p', desc: 'protocol name' },
  { token: '%z', desc: 'sequence name' },
  { token: '%e', desc: 'echo number' },
  { token: '%a', desc: 'coil name' },
  { token: '%m', desc: 'manufacturer' },
  { token: '%f', desc: 'folder name' },
]

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '8px 0',
  borderBottom: '1px solid #21262d',
  gap: 8,
}

const labelStyle: React.CSSProperties = {
  fontSize: 15,
  color: '#c9d1d9',
  flexShrink: 0,
}

const selectStyle: React.CSSProperties = {
  background: '#21262d',
  color: '#c9d1d9',
  border: '1px solid #30363d',
  borderRadius: 4,
  padding: '3px 6px',
  fontSize: 13,
  fontFamily: 'inherit',
}

export function SettingsForm({ options, onChange }: SettingsFormProps) {
  const set = <K extends keyof ConvertOptions>(key: K, value: ConvertOptions[K]) =>
    onChange({ ...options, [key]: value })

  return (
    <div style={{ padding: '12px 14px' }}>
      <div style={{ fontSize: 13, color: '#8b949e', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
        Conversion Settings
      </div>

      {/* Filename format */}
      <div style={{ ...rowStyle, flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
        <span style={labelStyle}>
          Filename pattern <span className="mono" style={{ color: '#8b949e', fontSize: 13 }}>-f</span>
        </span>
        <p style={{ margin: 0, fontSize: 13, color: '#8b949e', lineHeight: 1.5 }}>
          Sets the output filename. Tokens are replaced with DICOM metadata — click a token to append it.
        </p>
        <input
          type="text"
          value={options.filenameFormat}
          onChange={e => set('filenameFormat', e.target.value)}
          style={{
            width: '100%',
            background: '#21262d',
            color: '#c9d1d9',
            border: '1px solid #30363d',
            borderRadius: 4,
            padding: '5px 8px',
            fontSize: 13,
            fontFamily: 'IBM Plex Mono, monospace',
          }}
          spellCheck={false}
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 8px' }}>
          {TOKENS.map(({ token, desc }) => (
            <div
              key={token}
              onClick={() => set('filenameFormat', options.filenameFormat + token)}
              style={{ display: 'flex', alignItems: 'baseline', gap: 5, cursor: 'pointer', padding: '2px 4px', borderRadius: 3 }}
              onMouseEnter={e => (e.currentTarget.style.background = '#21262d')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <span className="mono" style={{ fontSize: 13, color: '#58a6ff', flexShrink: 0 }}>{token}</span>
              <span style={{ fontSize: 12, color: '#8b949e' }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Compression */}
      <div style={rowStyle}>
        <span style={labelStyle}>Compression <span className="mono" style={{ color: '#8b949e', fontSize: 13 }}>-z</span></span>
        <select
          value={options.compression}
          onChange={e => set('compression', e.target.value as ConvertOptions['compression'])}
          style={selectStyle}
        >
          <option value="i">gzip (internal)</option>
          <option value="y">gzip (pigz)</option>
          <option value="n">none (.nii)</option>
        </select>
      </div>

      {/* BIDS */}
      <div style={rowStyle}>
        <span style={labelStyle}>BIDS sidecar <span className="mono" style={{ color: '#8b949e', fontSize: 13 }}>-b</span></span>
        <select
          value={options.bids}
          onChange={e => set('bids', e.target.value as ConvertOptions['bids'])}
          style={selectStyle}
        >
          <option value="y">yes (.nii.gz + .json)</option>
          <option value="n">no (NIfTI only)</option>
          <option value="o">only (.json only)</option>
        </select>
      </div>

      {/* Merge 2D */}
      <div style={rowStyle}>
        <span style={labelStyle}>Merge 2D slices <span className="mono" style={{ color: '#8b949e', fontSize: 13 }}>-m</span></span>
        <select
          value={options.merge2D}
          onChange={e => set('merge2D', e.target.value as ConvertOptions['merge2D'])}
          style={selectStyle}
        >
          <option value="2">auto</option>
          <option value="y">always</option>
          <option value="n">never</option>
        </select>
      </div>

      {/* Ignore derived */}
      <div style={rowStyle}>
        <span style={labelStyle}>
          Ignore derived/localizer <span className="mono" style={{ color: '#8b949e', fontSize: 13 }}>-i</span>
        </span>
        <input
          type="checkbox"
          checked={options.ignoreDerived}
          onChange={e => set('ignoreDerived', e.target.checked)}
          style={{ accentColor: '#1f6feb', cursor: 'pointer', width: 15, height: 15 }}
        />
      </div>

      {/* Crop 3D */}
      <div style={{ ...rowStyle, borderBottom: 'none' }}>
        <span style={labelStyle}>
          Crop 3D acquisitions <span className="mono" style={{ color: '#8b949e', fontSize: 13 }}>-x</span>
        </span>
        <input
          type="checkbox"
          checked={options.crop3D}
          onChange={e => set('crop3D', e.target.checked)}
          style={{ accentColor: '#1f6feb', cursor: 'pointer', width: 15, height: 15 }}
        />
      </div>
    </div>
  )
}
