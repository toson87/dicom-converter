import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { Niivue } from '@niivue/niivue'

export interface NiftiViewerHandle {
  loadFile: (file: File) => Promise<void>
  clear: () => Promise<void>
}

export const NiftiViewer = forwardRef<NiftiViewerHandle>(function NiftiViewer(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const nvRef = useRef<Niivue | null>(null)
  const objectURLRef = useRef<string | null>(null)
  const attachPromiseRef = useRef<Promise<unknown> | null>(null)

  useEffect(() => {
    if (!canvasRef.current) return
    const nv = new Niivue({
      backColor: [0.05, 0.05, 0.07, 1],
      show3Dcrosshair: true,
      isColorbar: false,
    })
    nvRef.current = nv
    attachPromiseRef.current = nv.attachToCanvas(canvasRef.current)
    return () => {
      if (objectURLRef.current) URL.revokeObjectURL(objectURLRef.current)
    }
  }, [])

  useImperativeHandle(ref, () => ({
    async loadFile(file: File) {
      const nv = nvRef.current
      if (!nv) return
      await attachPromiseRef.current
      if (objectURLRef.current) URL.revokeObjectURL(objectURLRef.current)
      const url = URL.createObjectURL(file)
      objectURLRef.current = url
      await nv.loadVolumes([{ url, name: file.name }])
    },
    async clear() {
      const nv = nvRef.current
      if (!nv) return
      if (objectURLRef.current) {
        URL.revokeObjectURL(objectURLRef.current)
        objectURLRef.current = null
      }
      await nv.loadVolumes([])
    },
  }))

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  )
})
