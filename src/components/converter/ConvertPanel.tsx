import type { ConvertOptions, ConvertedFileGroup } from '../../types/conversion'
import { SettingsForm } from './SettingsForm'
import { ResultsList } from './ResultsList'
import { downloadAsZip } from '../../lib/zip/exporter'

interface ConvertPanelProps {
  options: ConvertOptions
  onOptionsChange: (options: ConvertOptions) => void
  selectedCount: number
  totalSeriesCount: number
  ready: boolean
  converting: boolean
  error: string | null
  results: ConvertedFileGroup[]
  viewingBasename: string | null
  onConvert: () => void
  onViewNifti: (group: ConvertedFileGroup) => void
}

export function ConvertPanel({
  options,
  onOptionsChange,
  selectedCount,
  totalSeriesCount,
  ready,
  converting,
  error,
  results,
  viewingBasename,
  onConvert,
  onViewNifti,
}: ConvertPanelProps) {
  const allOutputFiles = results.flatMap(g => [g.niftiFile, g.jsonFile, ...g.otherFiles].filter(Boolean) as File[])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#161b22' }}>
      {/* Settings - scrollable */}
      <div style={{ flex: 1, overflowY: 'auto', borderBottom: '1px solid #30363d' }}>
        <SettingsForm options={options} onChange={onOptionsChange} />
      </div>

      {/* Convert button area */}
      <div style={{ padding: '12px 14px', borderBottom: results.length > 0 ? '1px solid #30363d' : 'none', flexShrink: 0 }}>
        <button
          onClick={onConvert}
          disabled={!ready || converting || selectedCount === 0}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: 15,
            fontWeight: 500,
            background: !ready || converting || selectedCount === 0 ? '#21262d' : '#238636',
            color: !ready || converting || selectedCount === 0 ? '#484f58' : '#fff',
            border: '1px solid #30363d',
            borderRadius: 6,
            cursor: ready && !converting && selectedCount > 0 ? 'pointer' : 'not-allowed',
            transition: 'background 120ms',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          {converting ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
              Converting…
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="17,1 21,5 17,9"/><path d="M3,11V9a4,4,0,0,1,4-4h14"/><polyline points="7,23 3,19 7,15"/><path d="M21,13v2a4,4,0,0,1-4,4H3"/>
              </svg>
              {!ready ? 'Initialising…' : selectedCount === 0 ? 'No series selected' : `Convert ${selectedCount} of ${totalSeriesCount} series`}
            </>
          )}
        </button>

        {error && (
          <div
            style={{
              marginTop: 8,
              padding: '8px 10px',
              background: '#3d0f10',
              border: '1px solid #da3633',
              borderRadius: 4,
              color: '#ff8a80',
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}
      </div>

      {/* Results - scrollable */}
      {results.length > 0 && (
        <div style={{ overflowY: 'auto', flexShrink: 0, maxHeight: '45%' }}>
          <div style={{ padding: '10px 14px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, color: '#8b949e', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Outputs ({results.length})
            </span>
            {allOutputFiles.length > 1 && (
              <button
                onClick={() => downloadAsZip(allOutputFiles)}
                style={{
                  padding: '4px 10px',
                  fontSize: 13,
                  background: 'transparent',
                  color: '#58a6ff',
                  border: '1px solid #1f6feb',
                  borderRadius: 4,
                  cursor: 'pointer',
                }}
              >
                ↓ Download all as ZIP
              </button>
            )}
          </div>
          <ResultsList results={results} viewingBasename={viewingBasename} onViewNifti={onViewNifti} />
        </div>
      )}
    </div>
  )
}
