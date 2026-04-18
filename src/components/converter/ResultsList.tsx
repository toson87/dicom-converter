import type { ConvertedFileGroup } from '../../types/conversion'
import { downloadFile } from '../../lib/zip/exporter'

interface ResultsListProps {
  results: ConvertedFileGroup[]
  viewingBasename: string | null
  onViewNifti: (group: ConvertedFileGroup) => void
}

export function ResultsList({ results, viewingBasename, onViewNifti }: ResultsListProps) {
  if (results.length === 0) return null

  return (
    <div style={{ padding: '0 14px 12px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {results.map(group => {
          const isViewing = viewingBasename === group.basename
          return (
            <div
              key={group.basename}
              style={{
                background: isViewing ? 'rgba(31,111,235,0.1)' : '#0d1117',
                border: `1px solid ${isViewing ? '#1f6feb' : '#30363d'}`,
                borderRadius: 6,
                padding: '8px 10px',
              }}
            >
              <div
                className="mono"
                style={{ fontSize: 13, color: '#c9d1d9', marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                title={group.basename}
              >
                {group.basename}
              </div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {group.niftiFile && (
                  <>
                    {!isViewing && (
                      <button
                        onClick={() => onViewNifti(group)}
                        style={{
                          padding: '4px 10px',
                          fontSize: 13,
                          background: '#1f6feb',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 4,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polygon points="5,3 19,12 5,21"/>
                        </svg>
                        View
                      </button>
                    )}
                    <button
                      onClick={() => downloadFile(group.niftiFile!)}
                      style={{
                        padding: '4px 10px',
                        fontSize: 13,
                        background: 'transparent',
                        color: '#c9d1d9',
                        border: '1px solid #30363d',
                        borderRadius: 4,
                        cursor: 'pointer',
                      }}
                      title={group.niftiFile.name}
                    >
                      ↓ {group.niftiFile.name.endsWith('.gz') ? '.nii.gz' : '.nii'}
                    </button>
                  </>
                )}
                {group.jsonFile && (
                  <button
                    onClick={() => downloadFile(group.jsonFile!)}
                    style={{
                      padding: '4px 10px',
                      fontSize: 13,
                      background: 'transparent',
                      color: '#c9d1d9',
                      border: '1px solid #30363d',
                      borderRadius: 4,
                      cursor: 'pointer',
                    }}
                    title={group.jsonFile.name}
                  >
                    ↓ .json
                  </button>
                )}
                {group.otherFiles.map(f => (
                  <button
                    key={f.name}
                    onClick={() => downloadFile(f)}
                    style={{
                      padding: '4px 10px',
                      fontSize: 13,
                      background: 'transparent',
                      color: '#c9d1d9',
                      border: '1px solid #30363d',
                      borderRadius: 4,
                      cursor: 'pointer',
                    }}
                    title={f.name}
                  >
                    ↓ {f.name.split('.').pop()}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
