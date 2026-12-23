import type { PresentationCheck } from '../../selfAssessmentDraft/types/PresentationCheck'
import { blankAeatReference } from '../mappers/blankAeatReference'
import type { Return200 } from '../types/Return200'

/** Refuse to sign unless the dialog signs for the file's declarant and its text is the file itself, the AEAT's own reference aside. */
export const verify200Dialog = (
  check: PresentationCheck,
  data: Return200,
): void => {
  if (!check.signer || !check.onBehalfOf.startsWith(data.nif))
    throw new Error('AEAT signature dialog is not for the modelo 200 declarant')
  // The dialog escapes every closing tag as `<\/`, which unescapeZkLabel keeps.
  const signed = check.signedText.replaceAll('<\\/', '</')
  if (blankAeatReference(signed) !== blankAeatReference(data.text))
    throw new Error('AEAT signature content differs from the modelo 200 file')
}
