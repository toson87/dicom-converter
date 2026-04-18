import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DicomFile, DicomSeries, DicomStudy, WorkspaceState } from '../types/dicom'
import { addFileToWorkspace, parseDicomFile } from '../lib/dicom/parser'

export interface LoadProgress {
  total: number
  processed: number
  failed: number
  currentFile: string
}

export function useWorkspace() {
  const [state, setState] = useState<WorkspaceState>({ studies: new Map() })
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState<LoadProgress>({ total: 0, processed: 0, failed: 0, currentFile: '' })
  const seenFiles = useRef<Set<string>>(new Set())

  const [selectedStudyUID, setSelectedStudyUID] = useState<string | null>(null)
  const [selectedSeriesUID, setSelectedSeriesUID] = useState<string | null>(null)
  const [activeInstanceIndex, setActiveInstanceIndex] = useState(0)

  const addFiles = useCallback(async (files: File[]) => {
    setLoading(true)
    setProgress({ total: files.length, processed: 0, failed: 0, currentFile: '' })

    const accepted: DicomFile[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const key = `${file.name}:${file.size}:${file.lastModified}`
      setProgress(p => ({ ...p, processed: i, currentFile: file.name }))

      if (seenFiles.current.has(key)) continue
      seenFiles.current.add(key)

      const outcome = await parseDicomFile(file)
      if (outcome.file) {
        accepted.push(outcome.file)
      }

      if (i % 10 === 0) await new Promise(r => setTimeout(r, 0))
    }

    if (accepted.length > 0) {
      setState(prev => {
        let studies = prev.studies
        for (const df of accepted) studies = addFileToWorkspace(studies, df)
        return { studies }
      })
    }

    setProgress(p => ({ ...p, processed: files.length }))
    setLoading(false)
  }, [])

  const selectSeries = useCallback((studyUID: string, seriesUID: string) => {
    setSelectedStudyUID(studyUID)
    setSelectedSeriesUID(seriesUID)
  }, [])

  useEffect(() => {
    setActiveInstanceIndex(0)
  }, [selectedSeriesUID])

  const clearAll = useCallback(() => {
    seenFiles.current.clear()
    setState({ studies: new Map() })
    setSelectedStudyUID(null)
    setSelectedSeriesUID(null)
    setActiveInstanceIndex(0)
  }, [])

  const totalInstances = useMemo(() => {
    let count = 0
    for (const study of state.studies.values()) {
      for (const series of study.series.values()) {
        count += series.instances.length
      }
    }
    return count
  }, [state.studies])

  const getFilesForSeries = useCallback(
    (studyUID: string, seriesUID: string): File[] => {
      const study = state.studies.get(studyUID)
      if (!study) return []
      const series = study.series.get(seriesUID)
      if (!series) return []
      return series.instances.map(i => i.file)
    },
    [state.studies],
  )

  const getFilesForSelectedSeries = useCallback(
    (selectedSeriesUIDs: Set<string>): File[] => {
      const files: File[] = []
      for (const study of state.studies.values()) {
        for (const series of study.series.values()) {
          if (selectedSeriesUIDs.has(series.seriesInstanceUID)) {
            for (const inst of series.instances) files.push(inst.file)
          }
        }
      }
      return files
    },
    [state.studies],
  )

  const allSeriesUIDs = useMemo((): Set<string> => {
    const uids = new Set<string>()
    for (const study of state.studies.values()) {
      for (const series of study.series.values()) {
        uids.add(series.seriesInstanceUID)
      }
    }
    return uids
  }, [state.studies])

  const studyList = useMemo((): DicomStudy[] => Array.from(state.studies.values()), [state.studies])

  const activeSeries = useMemo((): DicomSeries | null => {
    if (!selectedStudyUID || !selectedSeriesUID) return null
    return state.studies.get(selectedStudyUID)?.series.get(selectedSeriesUID) ?? null
  }, [state.studies, selectedStudyUID, selectedSeriesUID])

  const activeInstance = useMemo((): DicomFile | null => {
    if (!activeSeries) return null
    return activeSeries.instances[activeInstanceIndex] ?? null
  }, [activeSeries, activeInstanceIndex])

  return {
    studies: state.studies,
    studyList,
    loading,
    progress,
    totalInstances,
    allSeriesUIDs,
    addFiles,
    clearAll,
    getFilesForSeries,
    getFilesForSelectedSeries,
    selectedStudyUID,
    selectedSeriesUID,
    activeInstanceIndex,
    activeInstance,
    activeSeries,
    selectSeries,
    setActiveInstance: setActiveInstanceIndex,
  }
}
