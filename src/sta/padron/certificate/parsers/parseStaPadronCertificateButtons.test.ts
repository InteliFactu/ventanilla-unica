import { describe, expect, it } from 'vitest'

import { parseStaPadronCertificateButtons } from './parseStaPadronCertificateButtons'

const button = (code: string, label: string): string =>
  `<a href="#" onclick="callWidgetEventExecuteOn('DATOS_HABITANTE', 'BOTON', 'IMPRIMIR', '${code}', '/sta/docs/GetDocumentServlet','');"><span class="a-text">${label}</span></a>`

describe('parseStaPadronCertificateButtons', () => {
  it('lists the IMPRIMIR buttons with their codes and labels', () => {
    expect(
      parseStaPadronCertificateButtons(
        button('EPOB_VC_0010', 'Certificado individual') +
          button('EPOB_VC_0210', 'Certificado empadronamiento colectivo'),
      ),
    ).toEqual([
      { code: 'EPOB_VC_0010', label: 'Certificado individual' },
      { code: 'EPOB_VC_0210', label: 'Certificado empadronamiento colectivo' },
    ])
  })
})
