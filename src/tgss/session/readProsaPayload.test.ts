import { describe, expect, it } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { readProsaPayload } from './readProsaPayload'

const url =
  'https://sp.seg-social.es/ProsaInternet/OnlineAccess;jsessionid=abc?ticket=secret'

const prosaPage = (ticket: string, xml: string): string =>
  `<html><body><input type="hidden" id="ARQ.SPM.TICKET" value="${ticket}"/>` +
  `<script id="xml" type="text/plain">${xml}</script></body></html>`

describe('readProsaPayload', () => {
  it('reads the ticket and the ProsaXMLData block', () => {
    const xml = '<ProsaXMLData><tipoEjecucion>O</tipoEjecucion></ProsaXMLData>'
    const result = readProsaPayload(
      htmlResponse(url, prosaPage('a66813372eac4554', xml)),
    )
    expect(result.ticket).toBe('a66813372eac4554')
    expect(result.xml).toBe(xml)
  })

  it('throws when the ticket element is missing', () => {
    const xml = '<script id="xml" type="text/plain">data</script>'
    expect(() => readProsaPayload(htmlResponse(url, xml))).toThrow(
      /no Prosa ticket/,
    )
  })

  it('throws when the xml script block is missing', () => {
    const html = '<input type="hidden" id="ARQ.SPM.TICKET" value="a1"/>'
    expect(() => readProsaPayload(htmlResponse(url, html))).toThrow(
      /no Prosa ticket/,
    )
  })

  it('names the page that answered, without its query or session id', () => {
    const html = '<html><head><title>Mantenimiento</title></head></html>'
    expect(() => readProsaPayload(htmlResponse(url, html))).toThrow(
      'TGSS: no Prosa ticket or XML payload in the response (HTTP 200 from sp.seg-social.es/ProsaInternet/OnlineAccess, page title "Mantenimiento")',
    )
  })
})
