import { describe, expect, it } from 'vitest'

import { htmlResponse } from '../../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../../http/fixtures/scriptedClient'
import { justiciaUrls } from '../../session/justiciaUrls'
import { fetchDocumentTree } from './fetchDocumentTree'

const session = {
  url: 'https://eje.justicia.es/visor-webapp/visor',
  csrf: 'csrf',
  execution: 'e1s1',
  codExpediente: '1',
  procedimiento: 'ETJ 153/2026',
}
const answering = (body: string) =>
  scriptedClient(htmlResponse(justiciaUrls.visorAjax, body))

describe('fetchDocumentTree', () => {
  it('takes an empty tree as no documents', async () => {
    expect(await fetchDocumentTree(answering('{"tree":[]}'), session)).toEqual(
      [],
    )
  })

  it.each(['{}', '{"tree":null}', '{"error":"sesion"}'])(
    'refuses %s instead of reporting no documents',
    async (body) => {
      await expect(fetchDocumentTree(answering(body), session)).rejects.toThrow(
        /without a document tree/,
      )
    },
  )
})
