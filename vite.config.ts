import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/dicom-converter/',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 80,
    strictPort: false,
  },
  worker: {
    format: 'es',
  },
  build: {
    target: 'esnext',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/@niivue/niivue')) return 'niivue'
          if (id.includes('node_modules/@niivue/dcm2niix')) return 'dcm2niix'
          if (id.includes('node_modules/dicom-parser')) return 'dicom-parser'
          if (id.includes('node_modules/jszip')) return 'jszip'
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react-vendor'
          return undefined
        },
      },
    },
  },
  optimizeDeps: {
    exclude: ['@niivue/dcm2niix'],
    include: ['dicom-parser', 'jszip', 'file-saver'],
  },
})
