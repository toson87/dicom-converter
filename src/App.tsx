import { useCallback, useEffect, useRef, useState } from 'react'
import { AppShell } from './components/layout/AppShell'
import { TopBar } from './components/layout/TopBar'
import { DropZone } from './components/dropzone/DropZone'
import { StudyBrowser } from './components/browser/StudyBrowser'
import { NiftiViewer, type NiftiViewerHandle } from './components/viewer/NiftiViewer'
import { ConvertPanel } from './components/converter/ConvertPanel'
import { ProgressModal } from './components/ui/ProgressModal'
import { useDropzone } from './hooks/useDropzone'
import { useWorkspace } from './hooks/useWorkspace'
import { useConversion } from './hooks/useConversion'
import { DEFAULT_CONVERT_OPTIONS } from './types/conversion'
import type { ConvertOptions, ConvertedFileGroup } from './types/conversion'

export default function App() {
  const workspace = useWorkspace()
  const conversion = useConversion()
  const viewerRef = useRef<NiftiViewerHandle | null>(null)

  const [selectedSeriesUIDs, setSelectedSeriesUIDs] = useState<Set<string>>(new Set())
  const [options, setOptions] = useState<ConvertOptions>(DEFAULT_CONVERT_OPTIONS)
  const [viewingBasename, setViewingBasename] = useState<string | null>(null)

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

  const handleConvert = useCallback(() => {
    const files = workspace.getFilesForSelectedSeries(selectedSeriesUIDs)
    if (files.length === 0) return
    setViewingBasename(null)
    conversion.convert(files, options)
  }, [workspace, selectedSeriesUIDs, options, conversion])

  const handleViewNifti = useCallback(async (group: ConvertedFileGroup) => {
    if (!group.niftiFile || !viewerRef.current) return
    setViewingBasename(group.basename)
    await viewerRef.current.loadFile(group.niftiFile)
  }, [])

  // Auto-load first result into viewer after conversion
  useEffect(() => {
    if (conversion.results.length > 0 && !viewingBasename) {
      const first = conversion.results.find(g => g.niftiFile != null)
      if (first) handleViewNifti(first)
    }
  }, [conversion.results, viewingBasename, handleViewNifti])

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
              onToggleSeries={handleToggleSeries}
              onSelectAllInStudy={handleSelectAllInStudy}
              onDeselectAllInStudy={handleDeselectAllInStudy}
              onAddFiles={openFolderPicker}
              onClear={() => {
                workspace.clearAll()
                conversion.clearResults()
                setSelectedSeriesUIDs(new Set())
                setViewingBasename(null)
                viewerRef.current?.clear()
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
            conversion.results.length === 0 && !conversion.converting ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 12, color: '#484f58' }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#30363d" strokeWidth="1.5">
                  <rect x="2" y="2" width="20" height="20" rx="3"/>
                  <path d="M8 12h8M12 8v8" strokeLinecap="round"/>
                </svg>
                <div style={{ fontSize: 14 }}>Select series and click Convert</div>
                <div style={{ fontSize: 12 }}>{selectedCount} series selected</div>
              </div>
            ) : (
              <NiftiViewer ref={viewerRef} />
            )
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
