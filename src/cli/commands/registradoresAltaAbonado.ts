import { requestAbonadoAlta } from '../../registradores/abonado/requestAbonadoAlta'
import { validateAbonadoQuery } from '../../registradores/abonado/validators/validateAbonadoQuery'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

export const registradoresAltaAbonado: Command = {
  portal: 'registradores',
  action: 'alta-abonado',
  description:
    "Sign the certificate's company up as a usuario abonado of sede.registradores.org (information services with a prepaid Cartera virtual). Without --confirmar si it logs in, reads the sign-up form, the sede data and the terms (saved under --out), and prints the exact fields it would post and the wallet conditions; with --confirmar si, --captcha and VENTANILLA_UNICA_ABONADO_PASSWORD it posts the sign-up form only. It never loads the wallet or pays",
  options: [
    'correo',
    'telefono',
    'direccion',
    'codigo-postal',
    'municipio',
    'cargo',
    'irpf',
    'usuario',
    'captcha',
  ],
  effect: 'write',
  required: [
    'correo',
    'telefono',
    'direccion',
    'codigo-postal',
    'municipio',
    'cargo',
    'irpf',
    'usuario',
  ],
  run: async (client, options): Promise<unknown> => {
    const confirmed = isConfirmed(options)
    return requestAbonadoAlta(
      client,
      validateAbonadoQuery(options, confirmed),
      confirmed,
    )
  },
}
