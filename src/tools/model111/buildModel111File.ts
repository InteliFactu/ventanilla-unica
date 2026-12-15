import type { CliOptions } from '../../cli/types/CliOptions'
import { plainUpperText } from '../boeFixedWidth/mappers/plainUpperText'
import { validateNif } from '../nif/validators/validateNif'
import { build111Group } from './builders/build111Group'
import { build111Settlement } from './builders/build111Settlement'
import { read111Period } from './validators/read111Period'

/** AEAT dr111e16v18, corporate cash income. AUX has no external developer identifier. */
export const buildModel111File = (options: CliOptions): string => {
  const period = read111Period(options)
  const nif = validateNif(options['nif'] ?? '')
  const name = plainUpperText(options['nombre'] ?? '')
  if (
    !nif.valido ||
    !/^[A-HJNP-SUVW]/.test(nif.normalizado) ||
    !name ||
    name.length > 60
  )
    throw new Error(
      'Expected an entity NIF and legal name of at most 60 characters',
    )
  const work = build111Group(options['trabajo'] ?? '')
  const activities = build111Group(options['actividades'] ?? '')
  const tag = `T1110${period}0000>`
  return [
    `<${tag}<AUX>`,
    ' '.repeat(300),
    '</AUX><T11101000> I',
    nif.normalizado,
    name.padEnd(80),
    period,
    work.record,
    '0'.repeat(42),
    activities.record,
    '0'.repeat(252),
    build111Settlement(options, work.tax + activities.tax),
    ' '.repeat(437),
    `</T11101000></${tag}`,
  ].join('')
}
