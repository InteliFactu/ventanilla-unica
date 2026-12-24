import { pdfDictGet } from '../objects/pdfDictGet'
import { resolvePdfValue } from '../objects/resolvePdfValue'
import { decodeTextString } from '../parsers/decodeTextString'
import type { PdfDict } from '../types/PdfDict'
import type { PdfDocument } from '../types/PdfDocument'
import type { PdfPage } from '../types/PdfPage'
import { selectFormFields } from './selectFormFields'

/** The top-level AcroForm field whose /T is `name`, however the file encodes it. */
export const selectFieldByName = (
  doc: PdfDocument,
  form: PdfDict | undefined,
  name: string,
): PdfPage | undefined =>
  selectFormFields(doc, form).find((field) => {
    const title = resolvePdfValue(doc, pdfDictGet(field.dict, 'T'))
    return title?.kind === 'raw' && decodeTextString(title.text) === name
  })
