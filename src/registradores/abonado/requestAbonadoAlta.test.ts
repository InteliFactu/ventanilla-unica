import { describe, expect, it } from 'vitest'

import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { registradoresAbonadoPages } from '../fixtures/registradoresAbonadoPages'
import { requestAbonadoAlta } from './requestAbonadoAlta'
import type { AbonadoQuery } from './types/AbonadoQuery'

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
