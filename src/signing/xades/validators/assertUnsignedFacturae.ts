import { splitQualifiedName } from '../../xml/mappers/splitQualifiedName'
import { selectElementPath } from '../../xml/selectors/selectElementPath'
import type { XmlElement } from '../../xml/types/XmlElement'

/** Refuse to add a second signature to an invoice: the Facturae profile covers every other signature, so the first one would stop verifying. */
export const assertUnsignedFacturae = (root: XmlElement): void => {
  const existing = selectElementPath(
    root,
    (element) => splitQualifiedName(element.name).local === 'Signature',
  )
  if (existing !== undefined)
    throw new Error('Facturae already contains a signature')
}
