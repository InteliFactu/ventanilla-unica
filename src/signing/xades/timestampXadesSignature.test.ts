import { createHash } from 'node:crypto'

import { describe, expect, it } from 'vitest'

import { buildTestIdentity } from '../fixtures/buildTestIdentity'
import { answerTestTimestamp } from '../tsp/fixtures/answerTestTimestamp'
import { canonicalizeSubtree } from '../xml/mappers/canonicalizeSubtree'
import { parseXmlDocument } from '../xml/parsers/parseXmlDocument'
import { hasXmlsec } from './fixtures/hasXmlsec'
import { xmlsecVerifies } from './fixtures/xmlsecVerifies'
import { selectElementByLocalName } from './selectors/selectElementByLocalName'
import { selectPathById } from './selectors/selectPathById'
import { selectXadesQualifyingPath } from './selectors/selectXadesQualifyingPath'
import { signXml } from './signXml'
import { timestampXadesSignature } from './timestampXadesSignature'
import type { XadesMode } from './types/XadesMode'

const identity = buildTestIdentity()
const document = Buffer.from('<doc><item>synthetic</item></doc>')
const authority = {
  url: 'https://tsa.example.test/tsr',
  digest: 'sha256',
} as const

describe('timestampXadesSignature', () => {
  it.skipIf(!hasXmlsec).each(['enveloped', 'enveloping'] as const)(
    'stamps the C14N of the SignatureValue when %s, leaving the signature valid',
    async (mode: XadesMode) => {
      const signed = signXml(identity, document, { mode })
      let query: Buffer = Buffer.alloc(0)
      const timestamped = await timestampXadesSignature(
        signed,
        authority,
        async (url, body) => {
          query = body
          return answerTestTimestamp(url, body)
        },
      )
      const value = selectElementByLocalName(
        parseXmlDocument(signed.xml).root,
        'SignatureValue',
      )
      const imprint = createHash('sha256')
        .update(
          canonicalizeSubtree(value, { withComments: false, exclusive: false }),
        )
        .digest()
      expect(query.includes(imprint)).toBe(true)
      expect(timestamped.toString()).toMatch(
        /<\/xades:SignedProperties><xades:UnsignedProperties><xades:UnsignedSignatureProperties><xades:SignatureTimeStamp><ds:CanonicalizationMethod Algorithm="http:\/\/www.w3.org\/TR\/2001\/REC-xml-c14n-20010315"><\/ds:CanonicalizationMethod><xades:EncapsulatedTimeStamp>/,
      )
      expect(xmlsecVerifies(timestamped)).toBe('')
    },
  )

  it('refuses a signature that already has unsigned properties', async () => {
    const signed = signXml(identity, document, { mode: 'enveloped' })
    const once = await timestampXadesSignature(
      signed,
      authority,
      answerTestTimestamp,
    )
    await expect(
      timestampXadesSignature(
        { ...signed, xml: once },
        authority,
        answerTestTimestamp,
      ),
    ).rejects.toThrow('already has unsigned properties')
  })

  it.each(['enveloped', 'enveloping'] as const)(
    'stamps the new signature, not the older one, when %s over a signed document',
    async (mode: XadesMode) => {
      const first = signXml(identity, document, { mode: 'enveloped' })
      const xml = await timestampXadesSignature(
        first,
        authority,
        answerTestTimestamp,
      )
      const second = signXml(identity, xml, { mode })
      const stamped = await timestampXadesSignature(
        second,
        authority,
        answerTestTimestamp,
      )
      const stampsOf = (id: string): number =>
        canonicalizeSubtree(
          selectXadesQualifyingPath(
            selectPathById(parseXmlDocument(stamped).root, id),
          ),
          { withComments: false, exclusive: false },
        ).split('<xades:SignatureTimeStamp>').length - 1
      expect(stampsOf(second.signatureId)).toBe(1)
      expect(stampsOf(first.signatureId)).toBe(1)
    },
  )

  it.skipIf(!hasXmlsec)(
    'leaves both signatures valid after stamping the second',
    async () => {
      const first = signXml(identity, document, { mode: 'enveloped' })
      const second = signXml(identity, first.xml, { mode: 'enveloped' })
      const stamped = await timestampXadesSignature(
        second,
        authority,
        answerTestTimestamp,
      )
      for (const id of [first.signatureId, second.signatureId])
        expect(xmlsecVerifies(stamped, undefined, id)).toBe('')
    },
  )
})
