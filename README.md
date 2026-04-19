# DICOM → NIfTI Converter

## 🌐 [Use it now → https://toson87.github.io/dicom-converter/](https://toson87.github.io/dicom-converter/)

A browser-based DICOM to NIfTI converter powered by [dcm2niix](https://github.com/rordenlab/dcm2niix) compiled to WebAssembly. All processing is 100% client-side — files never leave your browser.

## Features

- **100% client-side** — dcm2niix runs as a WASM module; nothing is uploaded to any server
- **Multi-series** — load a full DICOM study; convert individual series or all at once
- **NIfTI 3D viewer** — inspect converted volumes with the built-in NIfTI viewer (NiiVue)
- **DICOM viewer** — window/level, multi-slice scrubbing, zoom, pan before conversion
- **Batch download** — download all outputs as a ZIP
- **dcm2niix options** — configure compression, merge behaviour, and filename template

## Getting started

```bash
npm install
npm run dev        # http://localhost:5174
```

### Build for production

```bash
npm run build      # outputs to dist/
npm run preview    # serve production build locally
```

## Self-hosting

The app is a static single-page application. Copy `dist/` to any web server.

A reference nginx config is at `nginx/dicom-converter.conf`. The `deploy.sh` script builds and deploys to a local nginx setup.

## How it works

1. Drop a DICOM folder onto the app — files are parsed in-browser and organised into a study/series hierarchy
2. Select a series in the left panel and inspect it in the DICOM viewer
3. Click **Convert** — dcm2niix runs in a Web Worker (no UI freeze)
4. Results appear in the right panel; click a file to preview it in the NIfTI viewer
5. Download individual files or the full ZIP

## Tech stack

- React 19 + TypeScript + Vite
- [@niivue/dcm2niix](https://github.com/niivue/dcm2niix) — dcm2niix compiled to WASM
- [@niivue/niivue](https://github.com/niivue/niivue) — WebGL NIfTI viewer
- [dicom-parser](https://github.com/cornerstonejs/dicomParser) — DICOM metadata parsing
- [JSZip](https://stuk.github.io/jszip/) — ZIP generation
- Tailwind CSS, IBM Plex Sans/Mono

## Limitations

- Requires a browser with WebAssembly support (all modern browsers)
- Transfer syntaxes not supported by dcm2niix (e.g. some JPEG 2000 variants) will fail at conversion; the DICOM viewer can still display them
- Very large studies (10 000+ instances) may be slow to parse on the initial load

## License

MIT — see [LICENSE](LICENSE)

## Feedback

Bug reports, feature requests, or general feedback welcome — reach out at minhson.to@flinders.edu.au
