import type { AeatDebtReport } from './AeatDebtReport'

/** The agreement part of a debt report. */
export type DebtAgreements = Pick<
  AeatDebtReport,
  'agreements' | 'agreementsNote'
>
