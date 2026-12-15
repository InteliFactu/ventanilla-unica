import type { AbonadoResult } from '../types/AbonadoResult'
import type { PreparedAbonado } from '../types/PreparedAbonado'
import type { SavedTerms } from '../types/SavedTerms'
import { mapAbonadoPlan } from './mapAbonadoPlan'

/** The part of the answer that is the same planned or submitted. */
export const mapAbonadoBase = (
  prepared: PreparedAbonado,
  terms: SavedTerms,
): Pick<
  AbonadoResult,
  | 'action'
  | 'plan'
  | 'holder'
  | 'company'
  | 'fields'
  | 'terms'
  | 'walletMinimumNotice'
> => ({
  action: 'registradores alta-abonado',
  plan: mapAbonadoPlan(prepared, terms.wallet),
  holder: {
    nif: prepared.holder.idNif,
    name: `${prepared.holder.nombre} ${prepared.holder.apellido1} ${prepared.holder.apellido2}`,
  },
  company: {
    nif: prepared.holder.nifSociedad,
    name: prepared.sociedad.name,
  },
  fields: prepared.fields,
  terms: { url: terms.url, files: terms.files, wallet: terms.wallet },
  walletMinimumNotice: prepared.page.walletNotice,
})
