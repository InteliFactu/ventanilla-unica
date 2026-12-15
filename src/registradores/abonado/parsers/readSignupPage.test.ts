import { describe, expect, it } from 'vitest'

import { registradoresSignupPage } from '../../fixtures/registradoresSignupPage'
import { readSignupPage } from './readSignupPage'

const base = 'https://sede.registradores.org/site/alta/alta-abonado/noidt'

describe('readSignupPage', () => {
  it('reads the csrf, the action, the services, the captcha and the wallet notice', () => {
    expect(readSignupPage(registradoresSignupPage(), base)).toEqual({
      csrf: 'csrf-abonado',
      action:
        'https://sede.registradores.org/site/alta/confirmacion-nuevo-usuario/noidt',
      services: [
        {
          value: 'PROPIEDAD',
          label: 'Solicitar información (notas simples,…)',
        },
        {
          value: 'TELEMATICA',
          label: 'Presentar telemáticamente un documento',
        },
      ],
      captchaSiteKey: 'site-key-1',
      walletNotice:
        'Esta modalidad requiere de la precarga de un saldo suficiente, con un importe mínimo de 150€ en el momento del alta.',
    })
  })

  it('answers undefined for the logged-out page without the form', () => {
    expect(readSignupPage('<p>Acceder</p>', base)).toBeUndefined()
  })
})
