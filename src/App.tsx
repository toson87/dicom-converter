import { useCallback, useEffect, useRef, useState } from 'react'
import { AppShell } from './components/layout/AppShell'
import { TopBar } from './components/layout/TopBar'
import { DropZone } from './components/dropzone/DropZone'
import { StudyBrowser } from './components/browser/StudyBrowser'
import { ImageViewer } from './components/viewer/ImageViewer'
import { NiftiViewer, type NiftiViewerHandle } from './components/viewer/NiftiViewer'
import { ConvertPanel } from './components/converter/ConvertPanel'
import { ProgressModal } from './components/ui/ProgressModal'
import { useDropzone } from './hooks/useDropzone'
import { useWorkspace } from './hooks/useWorkspace'
import { useConversion } from './hooks/useConversion'
import { useViewport } from './hooks/useViewport'
import { DEFAULT_CONVERT_OPTIONS } from './types/conversion'
import type { ConvertOptions, ConvertedFileGroup } from './types/conversion'

type ViewMode = 'dicom' | 'nifti'

export default function App() {
  const workspace = useWorkspace()
  const conversion = useConversion()
  const viewport = useViewport()
  const viewerRef = useRef<NiftiViewerHandle | null>(null)

  const [selectedSeriesUIDs, setSelectedSeriesUIDs] = useState<Set<string>>(new Set())
  const [options, setOptions] = useState<ConvertOptions>(DEFAULT_CONVERT_OPTIONS)
  const [viewingBasename, setViewingBasename] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('dicom')

  // Auto-select all new series when workspace changes
  useEffect(() => {
    setSelectedSeriesUIDs(prev => {
      const next = new Set(prev)
      let changed = false
      for (const uid of workspace.allSeriesUIDs) {
        if (!next.has(uid)) { next.add(uid); changed = true }
      }
      return changed ? next : prev
    })
  }, [workspace.allSeriesUIDs])

  const { isDragging, inputRef, handleInputChange, openFolderPicker } = useDropzone({
    onFiles: workspace.addFiles,
  })

  const handleToggleSeries = useCallback((uid: string) => {
    setSelectedSeriesUIDs(prev => {
      const next = new Set(prev)
      if (next.has(uid)) next.delete(uid); else next.add(uid)
      return next
    })
  }, [])

  const handleSelectAllInStudy = useCallback((studyUID: string) => {
    const study = workspace.studies.get(studyUID)
    if (!study) return
    setSelectedSeriesUIDs(prev => {
      const next = new Set(prev)
      for (const uid of study.series.keys()) next.add(uid)
      return next
    })
  }, [workspace.studies])

  const handleDeselectAllInStudy = useCallback((studyUID: string) => {
    const study = workspace.studies.get(studyUID)
    if (!study) return
    setSelectedSeriesUIDs(prev => {
      const next = new Set(prev)
      for (const uid of study.series.keys()) next.delete(uid)
      return next
    })
  }, [workspace.studies])

  const handlePreviewSeries = useCallback((studyUID: string, seriesUID: string) => {
    workspace.selectSeries(studyUID, seriesUID)
    setViewMode('dicom')
  }, [workspace])

  const handleConvert = useCallback(() => {
    const seriesList: Array<{ files: File[], filenameFormat: string }> = []
    for (const study of workspace.studies.values()) {
      const studyDesc = study.studyDescription.replace(/[/\\:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '') || 'unknown'
      for (const series of study.series.values()) {
        if (selectedSeriesUIDs.has(series.seriesInstanceUID)) {
          const files = series.instances.map(i => i.file)
          if (files.length > 0) {
            const filenameFormat = options.filenameFormat.replace(/%U/g, studyDesc)
            seriesList.push({ files, filenameFormat })
          }
        }
      }
    }
    if (seriesList.length === 0) return
    setViewingBasename(null)
    conversion.convert(seriesList, options)
  }, [workspace.studies, selectedSeriesUIDs, options, conversion])

  const handleViewNifti = useCallback(async (group: ConvertedFileGroup) => {
    if (!group.niftiFile || !viewerRef.current) return
    setViewingBasename(group.basename)
    await viewerRef.current.loadFile(group.niftiFile)
  }, [])

  // Step 1: switch to NIfTI tab as soon as results arrive
  useEffect(() => {
    if (conversion.results.length > 0) setViewMode('nifti')
  }, [conversion.results.length])

  // Step 2: load first result only after NIfTI tab (and viewer) is mounted
  useEffect(() => {
    if (viewMode !== 'nifti' || conversion.results.length === 0 || viewingBasename) return
    const first = conversion.results.find(g => g.niftiFile != null)
    if (first) handleViewNifti(first)
  }, [viewMode, conversion.results, viewingBasename, handleViewNifti])

  const handleResetWindowLevel = useCallback((wc: number, ww: number) => {
    viewport.setWindowLevel(wc, ww)
  }, [viewport])

  const handleFullReset = useCallback(() => {
    viewport.reset(
      workspace.activeInstance?.windowCenter ?? undefined,
      workspace.activeInstance?.windowWidth ?? undefined,
    )
  }, [viewport, workspace.activeInstance])

  const hasFiles = workspace.studyList.length > 0
  const selectedCount = [...selectedSeriesUIDs].filter(uid => workspace.allSeriesUIDs.has(uid)).length
  let totalSeriesCount = 0
  for (const study of workspace.studyList) totalSeriesCount += study.series.size

  return (
    <>
      <AppShell
        header={
          <TopBar
            studyCount={workspace.studyList.length}
            instanceCount={workspace.totalInstances}
          />
        }
        left={
          hasFiles ? (
            <StudyBrowser
              studyList={workspace.studyList}
              selectedSeriesUIDs={selectedSeriesUIDs}
              previewSeriesUID={workspace.selectedSeriesUID}
              onToggleSeries={handleToggleSeries}
              onSelectAllInStudy={handleSelectAllInStudy}
              onDeselectAllInStudy={handleDeselectAllInStudy}
              onPreviewSeries={handlePreviewSeries}
              onAddFiles={openFolderPicker}
              onClear={() => {
                workspace.clearAll()
                conversion.clearResults()
                setSelectedSeriesUIDs(new Set())
                setViewingBasename(null)
                viewerRef.current?.clear()
                setViewMode('dicom')
              }}
            />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#484f58', fontSize: 13 }}>
              No files loaded
            </div>
          )
        }
        center={
          !hasFiles ? null : (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <TabBar
                active={viewMode}
                onChange={setViewMode}
                resultCount={conversion.results.length}
              />
              {viewMode === 'dicom' ? (
                <ImageViewer
                  instance={workspace.activeInstance}
                  series={workspace.activeSeries}
                  activeIndex={workspace.activeInstanceIndex}
                  onActiveIndexChange={workspace.setActiveInstance}
                  viewport={viewport.viewport}
                  onViewportChange={patch => viewport.setViewport(v => ({ ...v, ...patch }))}
                  onResetWindowLevel={handleResetWindowLevel}
                  onFullReset={handleFullReset}
                />
              ) : conversion.results.length > 0 ? (
                <NiftiViewer ref={viewerRef} />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: 12, color: '#484f58' }}>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#30363d" strokeWidth="1.5">
                    <rect x="2" y="2" width="20" height="20" rx="3"/>
                    <path d="M8 12h8M12 8v8" strokeLinecap="round"/>
                  </svg>
                  <div style={{ fontSize: 14 }}>Select series and click Convert</div>
                  <div style={{ fontSize: 12 }}>{selectedCount} series selected</div>
                </div>
              )}
            </div>
          )
        }
        right={
          <ConvertPanel
            options={options}
            onOptionsChange={setOptions}
            selectedCount={selectedCount}
            totalSeriesCount={totalSeriesCount}
            ready={conversion.ready}
            converting={conversion.converting}
            error={conversion.error}
            results={conversion.results}
            viewingBasename={viewingBasename}
            onConvert={handleConvert}
            onViewNifti={handleViewNifti}
          />
        }
      />

      {!hasFiles && (
        <DropZone
          isDragging={isDragging}
          inputRef={inputRef}
          onInputChange={handleInputChange}
          onBrowseClick={openFolderPicker}
          fullscreen
        />
      )}
      {hasFiles && isDragging && (
        <DropZone
          isDragging
          inputRef={inputRef}
          onInputChange={handleInputChange}
          onBrowseClick={openFolderPicker}
          fullscreen
        />
      )}

      <ProgressModal
        open={workspace.loading}
        title="Loading DICOM files…"
        message={workspace.progress.currentFile}
        processed={workspace.progress.processed}
        total={workspace.progress.total}
      />

      <ProgressModal
        open={conversion.converting}
        title="Converting to NIfTI…"
        message="Running dcm2niix WASM"
        processed={0}
        total={1}
        indeterminate
      />
    </>
  )
}

function TabBar({
  active,
  onChange,
  resultCount,
}: {
  active: ViewMode
  onChange: (m: ViewMode) => void
  resultCount: number
}) {
  const tab = (id: ViewMode, label: string, badge?: number) => {
    const isActive = active === id
    return (
      <button
        key={id}
        onClick={() => onChange(id)}
        style={{
          padding: '0 16px',
          height: '100%',
          fontSize: 13,
          fontWeight: 500,
          background: 'transparent',
          color: isActive ? '#e6edf3' : '#8b949e',
          border: 'none',
          borderBottom: isActive ? '2px solid #1f6feb' : '2px solid transparent',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          transition: 'color 120ms',
        }}
      >
        {label}
        {badge != null && badge > 0 && (
          <span style={{
            fontSize: 11,
            background: '#238636',
            color: '#fff',
            borderRadius: 10,
            padding: '1px 5px',
          }}>
            {badge}
          </span>
        )}
      </button>
    )
  }

  return (
    <div style={{
      height: 36,
      display: 'flex',
      alignItems: 'stretch',
      background: '#0d1117',
      borderBottom: '1px solid #30363d',
      flexShrink: 0,
    }}>
      {tab('dicom', 'DICOM')}
      {tab('nifti', 'NIfTI', resultCount > 0 ? resultCount : undefined)}
    </div>
  )
}
