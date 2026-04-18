import { useState } from 'react'
import type { DicomStudy } from '../../types/dicom'
import { Badge } from '../ui/Badge'

const MODALITY_COLOR: Record<string, 'blue' | 'green' | 'orange' | 'purple' | 'neutral'> = {
  MR: 'blue', CT: 'green', PT: 'orange', NM: 'orange', US: 'neutral',
  DX: 'neutral', CR: 'neutral', MG: 'neutral', OT: 'neutral',
}

interface StudyBrowserProps {
  studyList: DicomStudy[]
  selectedSeriesUIDs: Set<string>
  previewSeriesUID: string | null
  onToggleSeries: (uid: string) => void
  onSelectAllInStudy: (studyUID: string) => void
  onDeselectAllInStudy: (studyUID: string) => void
  onPreviewSeries: (studyUID: string, seriesUID: string) => void
  onAddFiles: () => void
  onClear: () => void
}

export function StudyBrowser({
  studyList,
  selectedSeriesUIDs,
  previewSeriesUID,
  onToggleSeries,
  onSelectAllInStudy,
  onDeselectAllInStudy,
  onPreviewSeries,
  onAddFiles,
  onClear,
}: StudyBrowserProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

  const toggleCollapse = (uid: string) =>
    setCollapsed(prev => {
      const next = new Set(prev)
      if (next.has(uid)) next.delete(uid); else next.add(uid)
      return next
    })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0d1117' }}>
      <header
        style={{
          padding: '12px 14px',
          borderBottom: '1px solid #30363d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <div>
          <div style={{ fontSize: 15, color: '#8b949e', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Workspace</div>
          <div style={{ fontSize: 15, fontWeight: 500 }}>
            {studyList.length} {studyList.length === 1 ? 'study' : 'studies'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={onAddFiles}
            title="Add more files"
            style={{ padding: '5px 10px', fontSize: 15, background: '#21262d', color: '#c9d1d9', border: '1px solid #30363d', borderRadius: 4 }}
          >
            + Add
          </button>
          <button
            onClick={onClear}
            title="Clear workspace"
            style={{ padding: '5px 10px', fontSize: 15, background: 'transparent', color: '#8b949e', border: '1px solid #30363d', borderRadius: 4 }}
          >
            Clear
          </button>
        </div>
      </header>

      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
        {studyList.map(study => {
          const seriesArr = Array.from(study.series.values())
          const isCollapsed = collapsed.has(study.studyInstanceUID)
          const allSelected = seriesArr.every(s => selectedSeriesUIDs.has(s.seriesInstanceUID))
          const noneSelected = seriesArr.every(s => !selectedSeriesUIDs.has(s.seriesInstanceUID))

          return (
            <div key={study.studyInstanceUID} style={{ marginBottom: 4 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  borderBottom: '1px solid #21262d',
                  gap: 6,
                }}
              >
                <button
                  onClick={() => toggleCollapse(study.studyInstanceUID)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#8b949e',
                    padding: '8px 6px 8px 14px',
                    fontSize: 10,
                    transform: isCollapsed ? 'rotate(-90deg)' : 'none',
                    transition: 'transform 120ms',
                    flexShrink: 0,
                  }}
                >
                  ▼
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {study.patientName || '(unnamed)'}
                  </div>
                  <div className="mono" style={{ fontSize: 16, color: '#8b949e' }}>
                    {study.studyDate || '—'} · {study.studyDescription || '—'}
                  </div>
                </div>
                <button
                  onClick={() => allSelected ? onDeselectAllInStudy(study.studyInstanceUID) : onSelectAllInStudy(study.studyInstanceUID)}
                  style={{
                    padding: '3px 8px',
                    fontSize: 13,
                    background: 'transparent',
                    color: '#8b949e',
                    border: '1px solid #30363d',
                    borderRadius: 3,
                    marginRight: 14,
                    flexShrink: 0,
                  }}
                  title={allSelected ? 'Deselect all series' : 'Select all series'}
                >
                  {allSelected ? '☑' : noneSelected ? '☐' : '⊟'} {seriesArr.length}
                </button>
              </div>

              {!isCollapsed && seriesArr.map(series => {
                const checked = selectedSeriesUIDs.has(series.seriesInstanceUID)
                const isPreviewed = previewSeriesUID === series.seriesInstanceUID
                const modalityColor = MODALITY_COLOR[series.modality] ?? 'neutral'
                return (
                  <div
                    key={series.seriesInstanceUID}
                    onClick={() => onPreviewSeries(study.studyInstanceUID, series.seriesInstanceUID)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 14px 8px 28px',
                      cursor: 'pointer',
                      background: isPreviewed ? 'rgba(126,231,135,0.08)' : checked ? 'rgba(31,111,235,0.08)' : 'transparent',
                      borderLeft: isPreviewed ? '2px solid #7ee787' : checked ? '2px solid #1f6feb' : '2px solid transparent',
                    }}
                    onMouseEnter={e => { if (!isPreviewed && !checked) e.currentTarget.style.background = '#161b22' }}
                    onMouseLeave={e => { if (!isPreviewed && !checked) e.currentTarget.style.background = 'transparent' }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleSeries(series.seriesInstanceUID)}
                      onClick={e => e.stopPropagation()}
                      style={{ margin: 0, cursor: 'pointer', accentColor: '#1f6feb', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {series.seriesDescription || `Series ${series.seriesNumber || '?'}`}
                      </div>
                      <div className="mono" style={{ fontSize: 16, color: '#8b949e', marginTop: 2, display: 'flex', gap: 6, alignItems: 'center' }}>
                        <Badge color={modalityColor}>{series.modality || '??'}</Badge>
                        <span>#{series.seriesNumber} · {series.instances.length} img</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}
