import { useCallback, useEffect, useRef, useState } from 'react'
import { Dcm2niix } from '@niivue/dcm2niix'
import type { ConvertOptions, ConvertedFileGroup } from '../types/conversion'

function groupConvertedFiles(files: File[]): ConvertedFileGroup[] {
  const map = new Map<string, ConvertedFileGroup>()

  for (const file of files) {
    const name = file.name
    let basename = name
    let type: 'nifti' | 'json' | 'other' = 'other'

    if (name.endsWith('.nii.gz')) {
      basename = name.slice(0, -7)
      type = 'nifti'
    } else if (name.endsWith('.nii')) {
      basename = name.slice(0, -4)
      type = 'nifti'
    } else if (name.endsWith('.json')) {
      basename = name.slice(0, -5)
      type = 'json'
    } else if (name.endsWith('.bvec') || name.endsWith('.bval')) {
      basename = name.slice(0, -5)
    }

    if (!map.has(basename)) {
      map.set(basename, { basename, niftiFile: null, jsonFile: null, otherFiles: [] })
    }
    const group = map.get(basename)!
    if (type === 'nifti') group.niftiFile = file
    else if (type === 'json') group.jsonFile = file
    else group.otherFiles.push(file)
  }

  return Array.from(map.values()).sort((a, b) => a.basename.localeCompare(b.basename))
}

export function useConversion() {
  const dcm2niixRef = useRef<Dcm2niix | null>(null)
  const [ready, setReady] = useState(false)
  const [converting, setConverting] = useState(false)
  const [results, setResults] = useState<ConvertedFileGroup[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dcm2niix = new Dcm2niix()
    dcm2niixRef.current = dcm2niix
    dcm2niix.init()
      .then(() => setReady(true))
      .catch(e => setError(`Failed to initialize dcm2niix: ${e instanceof Error ? e.message : String(e)}`))
    return () => {
      dcm2niix.worker?.terminate()
    }
  }, [])

  const convert = useCallback(async (files: File[], options: ConvertOptions) => {
    const dcm2niix = dcm2niixRef.current
    if (!dcm2niix || !ready) return
    setConverting(true)
    setError(null)
    try {
      const processor = dcm2niix.input(files)
        .f(options.filenameFormat)
        .z(options.compression)
        .b(options.bids)
        .m(options.merge2D)
        .i(options.ignoreDerived ? 'y' : 'n')
        .x(options.crop3D ? 'y' : 'n')

      const convertedFiles = await processor.run()
      setResults(groupConvertedFiles(convertedFiles))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setConverting(false)
    }
  }, [ready])

  const clearResults = useCallback(() => setResults([]), [])

  return { ready, converting, results, error, convert, clearResults }
}
