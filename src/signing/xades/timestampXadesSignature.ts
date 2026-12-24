import { postTimestampQuery } from '../tsp/fetchers/postTimestampQuery'
import { requestTimestampToken } from '../tsp/requestTimestampToken'
import type { TimestampAuthority } from '../tsp/types/TimestampAuthority'
import type { TimestampPost } from '../tsp/types/TimestampPost'
import { canonicalizeSubtree } from '../xml/mappers/canonicalizeSubtree'
import { parseXmlDocument } from '../xml/parsers/parseXmlDocument'
import type { XmlElement } from '../xml/types/XmlElement'
import { buildUnsignedProperties } from './builders/buildUnsignedProperties'
import { formatSignedXml } from './formatters/formatSignedXml'
import { selectDirectElementPaths } from './selectors/selectDirectElementPaths'
import { selectPathById } from './selectors/selectPathById'
import { selectXadesQualifyingPath } from './selectors/selectXadesQualifyingPath'
import type { SignXmlResult } from './types/SignXmlResult'
import { validateNoUnsignedProperties } from './validators/validateNoUnsignedProperties'
import { xadesUris } from './xadesUris'

/**
 * Turn the XAdES-B signature `signXml` wrote into XAdES-T: ask the TSA to
 * stamp the C14N of ds:SignatureValue and append UnsignedProperties with the
 * token to its QualifyingProperties. The signature is found by its Id: the
 * document may carry older ones. Nothing signed changes.
 */
export const timestampXadesSignature = async (
  signed: Pick<SignXmlResult, 'xml' | 'signatureId'>,
  authority: TimestampAuthority,
  post: TimestampPost = postTimestampQuery,
): Promise<Buffer> => {
  const document = parseXmlDocument(signed.xml)
  const signature = selectPathById(document.root, signed.signatureId)
  const [value] = selectDirectElementPaths(
    signature,
    'SignatureValue',
    xadesUris.ds,
  )
  if (value === undefined)
    throw new Error('the signature has no SignatureValue')
  const qualifying = selectXadesQualifyingPath(signature)
  validateNoUnsignedProperties(qualifying)
  const canonical = canonicalizeSubtree(value, {
    withComments: false,
    exclusive: false,
  })
  const token = await requestTimestampToken(
    Buffer.from(canonical),
    authority,
    post,
  )
  const prefix = (path: readonly XmlElement[]): string =>
    path.at(-1)?.name.split(':')[0] ?? ''
  qualifying
    .at(-1)
    ?.children.push(
      buildUnsignedProperties(prefix(qualifying), prefix(value), token),
    )
  return formatSignedXml(document)
}
