import type { WithdrawalPage } from '../types/WithdrawalPage'

/** What the baja would withdraw, one line each; the record count and amount only when the layout is decoded. */
export const mapWithdrawalPlan = (page: WithdrawalPage): readonly string[] => {
  const { header } = page
  return [
    `Withdraw modelo ${header.modelo} ${header.ejercicio} of ${header.nif}: justificante ${header.justificante}, periodo ${page.periodo || '0A'}, expediente ${page.expediente}`,
    `State now: ${page.estado}`,
    ...(header.registros === undefined
      ? []
      : [
          `Records: ${String(header.registros)}; total ${header.importe ?? ''}`,
        ]),
    `Signed with the firma básica as ${page.signerNif} ${page.signerNombre}`,
  ]
}
