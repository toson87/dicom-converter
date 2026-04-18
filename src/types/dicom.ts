import type { DataSet } from '../lib/dicom/parser'

export interface DicomFile {
  file: File
  dataSet: DataSet
  sopInstanceUID: string
  seriesInstanceUID: string
  studyInstanceUID: string
  instanceNumber: number
  rows: number
  columns: number
}

export interface DicomSeries {
  seriesInstanceUID: string
  seriesNumber: number
  seriesDescription: string
  modality: string
  instances: DicomFile[]
}

export interface DicomStudy {
  studyInstanceUID: string
  studyDate: string
  studyDescription: string
  patientName: string
  patientID: string
  series: Map<string, DicomSeries>
}

export interface WorkspaceState {
  studies: Map<string, DicomStudy>
}
