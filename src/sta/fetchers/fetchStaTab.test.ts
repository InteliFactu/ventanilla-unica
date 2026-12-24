import { describe, expect, it } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { fetchStaTab } from './fetchStaTab'

const origin = 'https://sede.example.es'
const tab = {
  pageCode: 'ANOTACIONES',
  screenId: 'ANOTACION',
  tabber: 'TABBER',
  tab: 'REPRESENTANTE',
}

const answer = (text: string, status = 200) => ({
  ...htmlResponse(`${origin}/sta/CarpetaPrivate/submitAjax.aa`, text),
  status,
})

describe('fetchStaTab', () => {
  it('reads the rows of the tab, and none from a tab without its script', async () => {
    const rows = answer(
      '<zones><![CDATA[var ds_ANOTACION_REPRESENTANTE = [{"a":1}];]]></zones>',
    )
    await expect(
      fetchStaTab(scriptedClient(answer(''), rows), origin, tab),
    ).resolves.toEqual({ ANOTACION_REPRESENTANTE: [{ a: 1 }] })
    await expect(
      fetchStaTab(
        scriptedClient(answer(''), answer('<zones></zones>')),
        origin,
        tab,
      ),
    ).resolves.toEqual({})
  })

  it.each([
    ['an HTTP 500', answer('<zones></zones>', 500), 'HTTP 500'],
    ['an HTML page', answer('<html><p>Acceder</p></html>'), 'HTTP 200'],
  ])('refuses %s instead of an empty tab', async (_reason, reply, status) => {
    await expect(
      fetchStaTab(scriptedClient(answer(''), reply), origin, tab),
    ).rejects.toThrow(
      `sede.example.es: the tab REPRESENTANTE of ANOTACIONES answered ${status} without its list`,
    )
  })
})
