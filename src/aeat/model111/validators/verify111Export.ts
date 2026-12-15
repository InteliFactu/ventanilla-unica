import { post111Events } from '../fetchers/post111Events'
import type { Open111 } from '../types/Open111'

/** AEAT stamps its own AUX metadata. Compare the entire 1,000-byte tax page. */
export const verify111Export = async (
  { session, payment }: Open111,
  page: string,
): Promise<void> => {
  const button = /'zul\.wgt\.Button','(\w+)',\{[^\n]*label:'Exportar'/.exec(
    payment,
  )?.[1]
  if (!button) throw new Error('Missing BOE export button')
  const response = await post111Events(session, [[button, 'onClick', {}]])
  const path = /"download",\["(\/wlpl\/OV17-M111\/zkau\/view\/[^"]+)"/.exec(
    response.replaceAll('\\/', '/'),
  )?.[1]
  if (!path) throw new Error('Missing BOE export URL')
  const exported = await session.client.request(session.baseUrl + path)
  if (
    exported.status !== 200 ||
    exported.body.length !== 1346 ||
    exported.body.subarray(328, 1328).toString('latin1') !== page
  )
    throw new Error('AEAT exported a different tax page')
}
