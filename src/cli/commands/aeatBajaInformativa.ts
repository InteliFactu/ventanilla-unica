import { withdrawInformative } from '../../aeat/informativeWithdrawal/withdrawInformative'
import { actAsAeatHolder } from '../../aeat/session/actAsAeatHolder'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

export const aeatBajaInformativa: Command = {
  portal: 'aeat',
  action: 'baja-informativa',
  description:
    'Withdraw a filed informative return ("Baja de declaración por Sustitución") so a sustitutiva can be filed: --modelo 349 --ejercicio 2026 --justificante 3492026100001. Without --confirmar si it finds the declaration (it must be in force and match modelo, ejercicio, justificante and declarant) and prints what it would withdraw; confirmed, it signs the baja with the firma básica and saves the AEAT answer with --out',
  options: ['nif', 'nombre', 'modelo', 'ejercicio', 'justificante'],
  nifFromCertificate: true,
  effect: 'write',
  required: ['modelo', 'ejercicio', 'justificante'],
  run: async (client, options, identity): Promise<unknown> => {
    const { nif, nombre, modelo, ejercicio, justificante } = options
    if (!nif) throw new Error('--nif is required')
    if (!modelo || !ejercicio || !justificante)
      throw new Error('--modelo, --ejercicio and --justificante are required')
    await actAsAeatHolder(client, identity, nif, nombre)
    return withdrawInformative(
      client,
      { nif, modelo, ejercicio, justificante },
      { confirmed: isConfirmed(options), outDir: options['out'] },
    )
  },
}
