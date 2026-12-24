import { changeTaxAddress } from '../../aeat/taxAddress/changeTaxAddress'
import { parseTaxAddressKind } from '../../aeat/taxAddress/parsers/parseTaxAddressKind'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

export const aeatDomicilio: Command = {
  portal: 'aeat',
  action: 'domicilio',
  description:
    'File a modelo 036 change of address for a legal entity: --domicilio fiscal (casilla 122, the default) or social (casilla 123). Without --confirmar si it validates the options and plans, sending nothing; confirmed, it fills, validates and files the 036, which changes that address at the AEAT, and saves its PDF in --out',
  options: [
    'nif',
    'out',
    'domicilio',
    'codigo-postal',
    'via',
    'tipo-numero',
    'numero',
    'complemento',
    'referencia-catastral',
    'lugar',
    'firmado',
    'calidad',
  ],
  effect: 'write',
  nifFromCertificate: true,
  required: ['calidad', 'codigo-postal', 'firmado', 'lugar', 'numero', 'via'],
  run: async (client, options): Promise<unknown> => {
    const nif = options['nif']
    if (!nif) throw new Error('--nif is required')
    return changeTaxAddress(client, {
      nif,
      domicilio: parseTaxAddressKind(options['domicilio']),
      codigoPostal: options['codigo-postal'] ?? '',
      via: options['via'] ?? '',
      tipoNumero: options['tipo-numero'] ?? 'NUMERO',
      numero: options['numero'] ?? '',
      complemento: options['complemento'],
      referenciaCatastral: options['referencia-catastral'] ?? '',
      lugar: options['lugar'] ?? '',
      firmado: options['firmado'] ?? '',
      calidad: options['calidad'] ?? '',
      confirm: isConfirmed(options),
      out: options['out'],
    })
  },
}
