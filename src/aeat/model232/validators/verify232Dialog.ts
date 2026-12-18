import type { PresentationCheck } from '../../selfAssessmentDraft/types/PresentationCheck'
import type { Return232 } from '../types/Return232'

/** Refuse to sign unless the dialog signs for the file's declarant and its text is the file itself. */
export const verify232Dialog = (
  check: PresentationCheck,
  data: Return232,
): void => {
  if (!check.signer || !check.onBehalfOf.startsWith(data.nif))
    throw new Error('AEAT signature dialog is not for the modelo 232 declarant')
  // The dialog escapes every closing tag as `<\/`, which unescapeZkLabel keeps.
  if (check.signedText.replaceAll('<\\/', '</') !== data.text)
    throw new Error('AEAT signature content differs from the modelo 232 file')
}
