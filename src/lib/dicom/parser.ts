import dicomParser from 'dicom-parser'
import type { DicomFile, DicomStudy, DicomSeries } from '../../types/dicom'

export type DataSet = ReturnType<typeof dicomParser.parseDicom>

function tag(hex: string): string {
  return `x${hex.toLowerCase()}`
}

export class ParseError extends Error {}

export interface ParseOutcome {
  file: DicomFile | null
  error: Error | null
}

export async function parseDicomFile(file: File): Promise<ParseOutcome> {
  try {
    const buffer = await file.arrayBuffer()
    const byteArray = new Uint8Array(buffer)
    const dataSet = dicomParser.parseDicom(byteArray)

    const sopInstanceUID = dataSet.string(tag('00080018')) ?? ''
    const seriesInstanceUID = dataSet.string(tag('0020000E')) ?? ''
    const studyInstanceUID = dataSet.string(tag('0020000D')) ?? ''

    if (!sopInstanceUID || !seriesInstanceUID || !studyInstanceUID) {
      return { file: null, error: new ParseError('Missing required UIDs') }
    }

    const instanceNumber = parseInt(dataSet.string(tag('00200013')) ?? '0', 10) || 0
    const rows = dataSet.uint16(tag('00280010')) ?? 0
    const columns = dataSet.uint16(tag('00280011')) ?? 0

    const transferSyntaxUID = dataSet.string(tag('00020010')) ?? '1.2.840.10008.1.2.1'
    const bitsAllocated = dataSet.uint16(tag('00280100')) ?? 16
    const bitsStored = dataSet.uint16(tag('00280101')) ?? bitsAllocated
    const highBit = dataSet.uint16(tag('00280102')) ?? bitsStored - 1
    const pixelRepresentation = dataSet.uint16(tag('00280103')) ?? 0
    const photometricInterpretation = (dataSet.string(tag('00280004')) ?? 'MONOCHROME2').trim()
    const wcRaw = dataSet.floatString(tag('00281050'))
    const wwRaw = dataSet.floatString(tag('00281051'))
    const windowCenter = wcRaw != null ? wcRaw : null
    const windowWidth = wwRaw != null ? wwRaw : null
    const rescaleSlope = dataSet.floatString(tag('00281053')) ?? 1
    const rescaleIntercept = dataSet.floatString(tag('00281052')) ?? 0

    return {
      file: {
        file, dataSet, sopInstanceUID, seriesInstanceUID, studyInstanceUID, instanceNumber, rows, columns,
        transferSyntaxUID, bitsAllocated, bitsStored, highBit, pixelRepresentation,
        photometricInterpretation, windowCenter, windowWidth, rescaleSlope, rescaleIntercept,
      },
      error: null,
    }
  } catch (err) {
    return { file: null, error: err instanceof Error ? err : new Error(String(err)) }
  }
}

export function addFileToWorkspace(
  studies: Map<string, DicomStudy>,
  df: DicomFile,
): Map<string, DicomStudy> {
  const next = new Map(studies)

  let study = next.get(df.studyInstanceUID)
  if (!study) {
    const t = (hex: string) => `x${hex.toLowerCase()}`
    study = {
      studyInstanceUID: df.studyInstanceUID,
      studyDate: df.dataSet.string(t('00080020')) ?? '',
      studyDescription: df.dataSet.string(t('00081030')) ?? '',
      patientName: df.dataSet.string(t('00100010')) ?? '(no name)',
      patientID: df.dataSet.string(t('00100020')) ?? '',
      series: new Map(),
    }
    next.set(df.studyInstanceUID, study)
  }

  let series = study.series.get(df.seriesInstanceUID)
  if (!series) {
    const t = (hex: string) => `x${hex.toLowerCase()}`
    series = {
      seriesInstanceUID: df.seriesInstanceUID,
      seriesNumber: parseInt(df.dataSet.string(t('00200011')) ?? '0', 10) || 0,
      seriesDescription: df.dataSet.string(t('0008103E')) ?? '',
      modality: df.dataSet.string(t('00080060')) ?? '',
      instances: [],
    } as DicomSeries
    study.series.set(df.seriesInstanceUID, series)
  }

  if (!series.instances.some(i => i.sopInstanceUID === df.sopInstanceUID)) {
    series.instances.push(df)
    series.instances.sort((a, b) => a.instanceNumber - b.instanceNumber)
  }

  return next
}
