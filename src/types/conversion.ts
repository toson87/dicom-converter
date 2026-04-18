export interface ConvertOptions {
  filenameFormat: string
  compression: 'y' | 'i' | 'n'
  bids: 'y' | 'n' | 'o'
  merge2D: 'n' | 'y' | '2'
  ignoreDerived: boolean
  crop3D: boolean
}

export const DEFAULT_CONVERT_OPTIONS: ConvertOptions = {
  filenameFormat: '%f_%p_%t_%s',
  compression: 'i',
  bids: 'y',
  merge2D: '2',
  ignoreDerived: false,
  crop3D: false,
}

export interface ConvertedFileGroup {
  basename: string
  niftiFile: File | null
  jsonFile: File | null
  otherFiles: File[]
}
