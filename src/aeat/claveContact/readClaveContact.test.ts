import { describe, expect, it } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { readClaveContact } from './readClaveContact'

const base = 'https://www1.agenciatributaria.gob.es/wlpl/BUCV-JDIT'
const entry = htmlResponse(
  `${base}/ModificaTelClvCert`,
  "<form id='idFormCarga' method='POST'></form>",
)
const gate = htmlResponse(
  `${base}/RecogidaDatoContrasteh`,
  "<form id='formRecogidaDatoContraste' method='POST'><input type='text' name='NUMSOPORTE' id='NUMSOPORTE' value='' maxlength='9' /></form>",
)
const form = (mobileType: string): string => `
<select id='TIPO_MOVIL' name='TIPO_MOVIL' onChange='ocultarPrefijo()'>  <option value=' ' ${mobileType === ' ' ? "selected = 'selected'" : ''}>Español</option> <option value='X' ${mobileType === 'X' ? "selected = 'selected'" : ''}>Extranjero</option></select>
<input type='text' name='PREFIJO' id='PREFIJO' value='${mobileType === 'X' ? '44' : ''}' maxlength='4' />
<input type='text' name='TELEFONO' id='TELEFONO' value='600000000' maxlength='9' />
<input type='text' name='TELEFONO2' id='TELEFONO2' value='600000000' maxlength='9' />
<input type='text' name='CORREOELECT' id='CORREOELECT' value='ana&#64;example.org' maxlength='320' />
<form id='formEnv02'>
<input type='hidden' id='NIF' name='NIF' value='00000000T' />
<input type='hidden' id='NOMBRE' name='NOMBRE' value='ANA EJEMPLO PRUEBA' />
<input type='hidden' id='TELEFONO_E' name='TELEFONO_E' value=' ' />
<input type='hidden' id='ESTADO_E' name='ESTADO_E' value='AL' />
</form>`
const contactForm = (mobileType: string): ReturnType<typeof htmlResponse> =>
  htmlResponse(`${base}/Pi24a01h`, form(mobileType))

describe('readClaveContact', () => {
  it('passes the support number check and reads the prefilled form', async () => {
    const client = scriptedClient(entry, gate, contactForm(' '))
    await expect(
      readClaveContact(client, '00000000t', 'abc123456'),
    ).resolves.toEqual({
      nif: '00000000T',
      name: 'ANA EJEMPLO PRUEBA',
      state: 'AL',
      foreignMobile: false,
      prefix: null,
      mobile: '600000000',
      email: 'ana@example.org',
    })
    const [loader, check] = client.request.mock.calls.slice(1)
    expect(loader).toEqual([
      `${base}/ModificaTelClvCert`,
      { method: 'POST', form: {}, referer: `${base}/ModificaTelClvCert` },
    ])
    expect(check?.[0]).toBe(`${base}/RecogidaDatoContrasteh`)
    expect(check?.[1]?.form).toMatchObject({ NUMSOPORTE: 'ABC123456' })
  })

  it('reads a foreign mobile and skips a check the AEAT did not ask for', async () => {
    const client = scriptedClient(entry, contactForm('X'))
    const contact = await readClaveContact(client, '00000000T', 'ABC123456')
    expect(contact).toMatchObject({ foreignMobile: true, prefix: '44' })
    expect(client.request.mock.calls).toHaveLength(2)
  })

  it('rejects a malformed support number before any request', async () => {
    const client = scriptedClient()
    await expect(
      readClaveContact(client, '00000000T', 'ABC-123'),
    ).rejects.toThrow('--soporte')
    expect(client.request.mock.calls).toHaveLength(0)
  })

  it('fails when the support number is refused', async () => {
    const client = scriptedClient(entry, gate, gate)
    await expect(
      readClaveContact(client, '00000000T', 'ABC123456'),
    ).rejects.toThrow('support number was refused')
  })

  it('sends no support number to a page that does not ask for it', async () => {
    const notice = htmlResponse(
      `${base}/Aviso`,
      '<p>Servicio no disponible</p>',
    )
    const client = scriptedClient(entry, notice)
    await expect(
      readClaveContact(client, '00000000T', 'ABC123456'),
    ).rejects.toThrow('was recognised')
    expect(client.request.mock.calls).toHaveLength(2)
  })

  it('refuses a form that lacks the e-mail field', async () => {
    const partial = htmlResponse(
      `${base}/Pi24a01h`,
      form(' ').replaceAll('CORREOELECT', 'CORREO'),
    )
    await expect(
      readClaveContact(
        scriptedClient(entry, gate, partial),
        '00000000T',
        'ABC123456',
      ),
    ).rejects.toThrow('was recognised')
  })

  it('refuses the form of another holder', async () => {
    const client = scriptedClient(entry, gate, contactForm(' '))
    await expect(
      readClaveContact(client, '11111111H', 'ABC123456'),
    ).rejects.toThrow('does not belong')
  })

  it('fails on refused pages', async () => {
    const refused = (url: string): ReturnType<typeof htmlResponse> => ({
      ...htmlResponse(url, ''),
      status: 403,
    })
    await expect(
      readClaveContact(
        scriptedClient(refused(`${base}/ModificaTelClvCert`)),
        '00000000T',
        'ABC123456',
      ),
    ).rejects.toThrow('not accepted')
    await expect(
      readClaveContact(
        scriptedClient(entry, refused(`${base}/ModificaTelClvCert`)),
        '00000000T',
        'ABC123456',
      ),
    ).rejects.toThrow('loader answered HTTP 403')
    await expect(
      readClaveContact(
        scriptedClient(entry, gate, refused(`${base}/Pi24a01h`)),
        '00000000T',
        'ABC123456',
      ),
    ).rejects.toThrow('check answered HTTP 403')
  })
})
