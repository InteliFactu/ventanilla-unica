import { issueStaPadronCertificate } from '../../sta/padron/certificate/issueStaPadronCertificate'
import { staPadronCertificateCodes } from '../../sta/padron/certificate/staPadronCertificateCodes'
import type { StaPadronCertificateType } from '../../sta/padron/certificate/types/StaPadronCertificateType'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

/** `ventanilla-unica caceres certificado-padron`: issue a padrón certificate at the Ayuntamiento de Cáceres. */
export const caceresCertificadoPadron: Command = {
  portal: 'caceres',
  action: 'certificado-padron',
  description:
    "Issue the holder's free padrón certificate at the Ayuntamiento de Cáceres (--tipo individual|historico|colectivo, default individual; colectivo names everyone at the address). Without --confirmar si it logs in, opens the padrón page and prints what it would request; with it, it issues the PDF and saves it in --out, which it requires. The issuing request is derived from the page script and untested live",
  options: ['tipo'],
  effect: 'write',
  run: async (client, options): Promise<unknown> => {
    const tipo = options['tipo'] ?? 'individual'
    if (!Object.hasOwn(staPadronCertificateCodes, tipo))
      throw new Error('--tipo must be individual, historico or colectivo')
    return issueStaPadronCertificate(
      client,
      tipo as StaPadronCertificateType,
      isConfirmed(options),
      options['out'],
    )
  },
}
