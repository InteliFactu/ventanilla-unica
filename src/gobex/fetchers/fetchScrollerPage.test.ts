import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import type { HttpResponse } from '../../http/types/HttpResponse'
import { fetchScrollerPage } from './fetchScrollerPage'

const url = 'https://sede.gobex.es/SEDE/privado/ciudadanos/x.jsf'

const page = (text: string): HttpResponse => ({
  status: 200,
  url,
  headers: {},
  body: Buffer.from(text),
  text,
})

const rows =
  '<table class="rich-table" id="f:grid"><tbody><tr class="rich-table-row "><td>a</td></tr></tbody></table>'

const scroller = { scrollerId: 'f:pages', formId: 'f' }

describe('fetchScrollerPage', () => {
  it('posts the A4J page request with the form fields', async () => {
    const request = vi.fn<HttpClient['request']>().mockResolvedValue(page(rows))
    await fetchScrollerPage(
      { request, cookie: () => undefined },
      page(
        '<form id="f" action="x.jsf"><input type="hidden" name="f" value="f"/></form>',
      ),
      scroller,
      { page: 3, gridId: 'f:grid' },
    )
    expect(request).toHaveBeenCalledWith(url, {
      timeoutMs: 180_000,
      method: 'POST',
      form: {
        f: 'f',
        AJAXREQUEST: '_viewRoot',
        'f:pages': '3',
        ajaxSingle: 'f:pages',
      },
      referer: url,
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    })
  })

  it('refuses a page without the scroller form', async () => {
    const request = vi.fn<HttpClient['request']>()
    await expect(
      fetchScrollerPage(
        { request, cookie: () => undefined },
        page('<p/>'),
        scroller,
        { page: 2, gridId: 'f:grid' },
      ),
    ).rejects.toThrow('Junta: no form f to page with')
  })
})
