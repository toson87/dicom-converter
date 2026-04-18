import JSZip from 'jszip'
import { saveAs } from 'file-saver'

export function downloadBlob(data: ArrayBuffer | Blob, filename: string): void {
  const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/octet-stream' })
  saveAs(blob, filename)
}

export function downloadFile(file: File): void {
  saveAs(file, file.name)
}

export async function downloadAsZip(files: File[], zipName?: string): Promise<void> {
  const zip = new JSZip()
  for (const f of files) {
    zip.file(f.name, await f.arrayBuffer(), { binary: true })
  }
  const buf = await zip.generateAsync({ type: 'arraybuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } })
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const name = zipName ?? `dicom-converted-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.zip`
  downloadBlob(buf, name)
}
