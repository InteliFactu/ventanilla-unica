import { pdfDictGet } from '../objects/pdfDictGet'
import { pdfRawNumber } from '../objects/pdfRawNumber'
import type { PdfDict } from '../types/PdfDict'
import { undoPngPredictor } from './undoPngPredictor'

/** Undo the PNG predictor named in /DecodeParms, if any; like /Filter, it may sit in a one-item array. */
export const applyPngPredictor = (dict: PdfDict, inflated: Buffer): Buffer => {
  const entry = pdfDictGet(dict, 'DecodeParms')
  const parms = entry?.kind === 'array' ? entry.items[0] : entry
  if (parms?.kind !== 'dict') return inflated
  const predictor = pdfRawNumber(pdfDictGet(parms, 'Predictor')) ?? 1
  if (predictor < 10) return inflated
  return undoPngPredictor(
    inflated,
    pdfRawNumber(pdfDictGet(parms, 'Columns')) ?? 1,
  )
}
