import { useCallback, useEffect, useState } from 'react'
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
  const [ready, setReady] = useState(false)
  const [converting, setConverting] = useState(false)
  const [results, setResults] = useState<ConvertedFileGroup[]>([])
  const [error, setError] = useState<string | null>(null)

  // Probe instance just to confirm the WASM worker loads successfully.
  useEffect(() => {
    const probe = new Dcm2niix()
    probe.init()
      .then(() => setReady(true))
      .catch(e => setError(`Failed to initialize dcm2niix: ${e instanceof Error ? e.message : String(e)}`))
      .finally(() => probe.worker?.terminate())
  }, [])

  // seriesList: one entry per series with its files and already-resolved filenameFormat.
  const convert = useCallback(async (seriesList: Array<{ files: File[], filenameFormat: string }>, options: ConvertOptions) => {
    if (!ready) return
    setConverting(true)
    setError(null)
    const allConverted: File[] = []
    try {
      for (const { files, filenameFormat } of seriesList) {
        // Each series needs its own Dcm2niix instance because the worker hardcodes
        // /input and /output directory names and never cleans them up — reusing
        // the same worker causes mkdir to throw EEXIST on the second run.
        const instance = new Dcm2niix()
        try {
          await instance.init()
          if (import.meta.env.DEV) console.log('[dcm2niix] converting series, files:', files.length, files[0]?.name)
          const convertedFiles: File[] = await instance.input(files)
            .f(filenameFormat)
            .z(options.compression)
            .b(options.bids)
            .m(options.merge2D)
            .i(options.ignoreDerived ? 'y' : 'n')
            .x(options.crop3D ? 'y' : 'n')
            .run()
          if (import.meta.env.DEV) console.log('[dcm2niix] series output:', convertedFiles.length, convertedFiles.map((f: File) => f.name))
          allConverted.push(...convertedFiles)
        } catch (seriesErr) {
          // Non-image series (SR, KO, PR, etc.) return exit code 2 — skip silently
          console.warn('[dcm2niix] skipping series:', seriesErr)
        } finally {
          instance.worker?.terminate()
        }
      }
      if (allConverted.length === 0) {
        setError('dcm2niix produced no output. Ensure the selected series contain image data.')
        return
      }
      setResults(groupConvertedFiles(allConverted))
    } catch (e) {
      console.error('[dcm2niix] error:', e)
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setConverting(false)
    }
  }, [ready])

  const clearResults = useCallback(() => setResults([]), [])

  return { ready, converting, results, error, convert, clearResults }
}
