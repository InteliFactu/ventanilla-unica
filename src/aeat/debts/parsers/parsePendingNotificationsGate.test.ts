import { describe, expect, it } from 'vitest'

import { parsePendingNotificationsGate } from './parsePendingNotificationsGate'

describe('parsePendingNotificationsGate', () => {
  it('reads the holder the AEAT names when pending notifications lock the page', () => {
    const html = `
      12345678Z En nombre propio Castellano Avisos
      <ul class = 'lista_espaciada'><li><span class='raquo'></span>12345678Z JANE DOE tiene notificaciones pendientes.</li>
      <li><span class='raquo'></span>Antes de continuar acceda al enlace: <a href='https://www1.agenciatributaria.gob.es/wlpl/GNNO-JDIT/SvInteresadosQuery?VEZ=BUSCAR1&F_TIPO_CONSULTA=not-no-datada'>Consultar notificaciones pendientes</a></li>
    `
    expect(parsePendingNotificationsGate(html)).toBe(
      '12345678Z JANE DOE tiene notificaciones pendientes.',
    )
  })

  it('returns undefined on a page without the notice', () => {
    expect(
      parsePendingNotificationsGate('Avisos No existen deudas para mostrar'),
    ).toBe(undefined)
  })
})
