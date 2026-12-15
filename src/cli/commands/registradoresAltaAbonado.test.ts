import { describe, expect, it } from 'vitest'

import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { registradoresAltaAbonado } from './registradoresAltaAbonado'

const options = {
  correo: 'oficina@example.com',
  telefono: '600000000',
  direccion: 'CALLE EJEMPLO 1',
  'codigo-postal': '10001',
  municipio: 'Cáceres',
  cargo: 'ADMINISTRADOR',
  irpf: 'si',
  usuario: 'ejemplo',
}

describe('registradoresAltaAbonado', () => {
  it('is a write command', () => {
    expect(registradoresAltaAbonado.effect).toBe('write')
  })

  it('refuses to submit without the captcha before any request', async () => {
    const client = scriptedClient()
    await expect(
      registradoresAltaAbonado.run(client, { ...options, confirmar: 'si' }),
    ).rejects.toThrow('--captcha is required')
    expect(client.request.mock.calls).toHaveLength(0)
  })
})
