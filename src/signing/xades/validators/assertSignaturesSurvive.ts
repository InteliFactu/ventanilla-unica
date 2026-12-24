import { baseNamespaceScope } from '../../xml/mappers/baseNamespaceScope'
import { selectElementPath } from '../../xml/selectors/selectElementPath'
import { selectXmlAttributeValue } from '../../xml/selectors/selectXmlAttributeValue'
import type { XmlElement } from '../../xml/types/XmlElement'
import { selectTopLevelXadesPaths } from '../selectors/selectTopLevelXadesPaths'
import { selectXadesDataReferences } from '../selectors/selectXadesDataReferences'
import { xadesUris } from '../xadesUris'

/**
 * Refuse a document with a signature that one more signature under the root
 * would break: one that signs the whole root without the XPath filter that
 * leaves other signatures out.
 */
export const assertSignaturesSurvive = (root: XmlElement): void => {
  const filters: readonly string[] = [xadesUris.xpath, xadesUris.xpathFilter2]
  const id = selectXmlAttributeValue(root, 'Id')
  const wholeRoot = id === undefined ? [''] : ['', `#${id}`]
  const breaks = selectTopLevelXadesPaths(root, [], baseNamespaceScope())
    .flatMap((signature) => selectXadesDataReferences(signature))
    .flatMap((path) => path.slice(-1))
    .some((reference) => {
      const uri = selectXmlAttributeValue(reference, 'URI')
      return (
        uri !== undefined &&
        wholeRoot.includes(uri) &&
        selectElementPath(reference, (element) =>
          filters.includes(selectXmlAttributeValue(element, 'Algorithm') ?? ''),
        ) === undefined
      )
    })
  if (breaks)
    throw new Error(
      'the document already carries a signature over all of it, and a second one inside would break the first; sign it with --modo enveloping or detached',
    )
}
