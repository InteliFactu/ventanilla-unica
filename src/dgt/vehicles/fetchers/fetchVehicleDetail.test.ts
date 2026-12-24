import { expect, it } from 'vitest'

import { htmlResponse } from '../../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../../http/fixtures/scriptedClient'
import { fetchVehicleDetail } from './fetchVehicleDetail'

const field =
  '<h4 class="col subtitle">Bastidor</h4></div><p class="x"> VF0</p>'

it.each([
  [500, field],
  [200, '<h1>Error</h1>'],
])('refuses a page that is not a detail (HTTP %i)', async (status, text) => {
  const client = scriptedClient({ ...htmlResponse('', text), status })
  await expect(fetchVehicleDetail(client, '/x')).rejects.toThrow(
    `did not come back (${String(status)})`,
  )
})
