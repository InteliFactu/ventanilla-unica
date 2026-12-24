import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import type { HttpResponse } from '../../http/types/HttpResponse'
import { registradoresAbonadoPages } from '../fixtures/registradoresAbonadoPages'
import { registradoresSignupPage } from '../fixtures/registradoresSignupPage'
import { requestAbonadoAlta } from './requestAbonadoAlta'
import type { AbonadoQuery } from './types/AbonadoQuery'
import type { AbonadoResult } from './types/AbonadoResult'

const query: AbonadoQuery = {
  correo: 'oficina@example.com',
  telefono: '600000000',
  direccion: 'CALLE EJEMPLO 1',
  codigoPostal: '10001',
  municipio: 'Cáceres',
  cargo: 'ADMINISTRADOR',
  irpfRetention: true,
  usuario: 'ejemplo',
}

describe('requestAbonadoAlta', () => {
  it('plans the sign-up without posting anything', async () => {
    const client = scriptedClient(...registradoresAbonadoPages())
    const result = await requestAbonadoAlta(client, query, false)
    expect(result.executed).toBe(false)
    expect(result.company).toEqual({
      nif: 'B00000000',
      name: 'EJEMPLO ACTIVIDADES SL',
    })
    expect(result.fields).toMatchObject({
      _csrf: 'csrf-abonado',
      legacyUserServices: 'PROPIEDAD',
      'company.type': 'SOCIEDAD_NORMAL_ABCD',
      'company.email': 'oficina@example.com',
      identificationNumber: '00000000T',
      'billingData.townId': '37',
    })
    expect(result.fields).not.toHaveProperty('pass')
    expect(JSON.stringify(result)).not.toContain('otra@example.com')
    expect(result.plan.join('\n')).toContain('reCAPTCHA site key site-key-1')
    const posts = client.request.mock.calls.filter(
      ([, options]) => options?.method === 'POST',
    )
    expect(
      posts.map(([url]) => url).some((url) => url.includes('confirmacion')),
    ).toBe(false)
  })

  it('refuses a holder that is already abonado', async () => {
    const pages = registradoresAbonadoPages()
    const user = pages[6]
    if (!user) throw new Error('fixture')
    const answer = {
      ...user,
      text: user.text.replace('"isAbonated":false', '"isAbonated":true'),
    }
    await expect(
      requestAbonadoAlta(
        scriptedClient(...pages.slice(0, 6), answer),
        query,
        false,
      ),
    ).rejects.toThrow('already a usuario abonado')
  })
})

describe('requestAbonadoAlta confirmed', () => {
  const posted =
    'https://sede.registradores.org/site/alta/confirmacion-nuevo-usuario/noidt'
  const userData = (isAbonated: boolean): HttpResponse =>
    htmlResponse(
      posted,
      JSON.stringify({
        idNif: '00000000T',
        nifSociedad: 'B00000000',
        isAbonated,
      }),
    )
  const signUp = async (
    ...answers: readonly HttpResponse[]
  ): Promise<AbonadoResult> =>
    requestAbonadoAlta(
      scriptedClient(...registradoresAbonadoPages(), ...answers),
      { ...query, captcha: 'solved' },
      true,
    )

  beforeEach(() => {
    vi.stubEnv('VENTANILLA_UNICA_ABONADO_PASSWORD', 'Synthetic-Pass-1')
  })
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('reports the sign-up once the sede lists the company as abonado', async () => {
    const result = await signUp(
      htmlResponse(posted, '<p>Alta</p>'),
      userData(true),
    )
    expect(result).toMatchObject({
      executed: true,
      receipt: { status: 200, message: 'Alta' },
    })
  })

  it('reports the form coming back as a refusal', async () => {
    await expect(
      signUp(
        htmlResponse(
          posted,
          `<p>Captcha incorrecto</p>${registradoresSignupPage()}`,
        ),
      ),
    ).rejects.toThrow(/refused the sign-up.*Captcha incorrecto/s)
  })

  it('claims neither outcome for HTTP 500 or an unproven page', async () => {
    await expect(
      signUp({ ...htmlResponse(posted, 'Error'), status: 500 }),
    ).rejects.toThrow(/may or may not be done.*the sede answered 500/)
    await expect(
      signUp(htmlResponse(posted, '<p>Gracias</p>'), userData(false)),
    ).rejects.toThrow(/may or may not be done.*it said: Gracias/)
  })
})
