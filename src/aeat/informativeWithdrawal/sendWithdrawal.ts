import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import { keepAfterAct } from '../../write/keepAfterAct'
import { isUnsentForm } from '../documentFiling/validators/isUnsentForm'
import { fetchInformativeDetail } from '../informatives/fetchers/fetchInformativeDetail'
import { postWithdrawal } from './fetchers/postWithdrawal'
import { withWithdrawalSignature } from './mappers/withWithdrawalSignature'
import { parseExpedienteEstado } from './parsers/parseExpedienteEstado'
import { parseWithdrawalAlerts } from './parsers/parseWithdrawalAlerts'
import { saveWithdrawalReceipt } from './saveWithdrawalReceipt'
import type { WithdrawalLocation } from './types/WithdrawalLocation'
import type { WithdrawalQuery } from './types/WithdrawalQuery'
import type { WithdrawalReceipt } from './types/WithdrawalReceipt'
import { isWithdrawnEstado } from './validators/isWithdrawnEstado'

/**
 * Post the signed baja once and read what it did. It counts as done only when
 * the answer carries a CSV or the declaration's state now says so; an answer
 * with neither throws, after keeping the page.
 */
export const sendWithdrawal = async (
  client: HttpClient,
  query: WithdrawalQuery,
  { filing, bajaUrl, page }: WithdrawalLocation,
  outDir: string | undefined,
): Promise<WithdrawalReceipt> => {
  const advice = `AEAT: the declaration ${query.justificante} may or may not be withdrawn; check its state with \`aeat informativas\` before trying again`
  const fields = withWithdrawalSignature(page)
  const answer = await guardAct(advice, async () =>
    postWithdrawal(client, bajaUrl, fields),
  )
  const alerts = parseWithdrawalAlerts(answer)
  if (alerts !== '') throw new Error(`AEAT refused the baja: ${alerts}`)
  const saved = await saveWithdrawalReceipt(client, query, answer, outDir)
  const after = await keepAfterAct(async () => ({
    estadoAfter: parseExpedienteEstado(
      await fetchInformativeDetail(client, query.nif, filing.expediente),
    ),
  }))
  const hasProof = saved.csv !== undefined && !isUnsentForm(answer)
  if (!hasProof && !isWithdrawnEstado(after.estadoAfter))
    throw new Error(
      `${advice} (cause: the answer does not confirm it, and the state reads ${after.estadoAfter ?? 'nothing'}${saved.responsePath === undefined ? '' : `; answer kept in ${saved.responsePath}`})`,
    )
  return {
    estadoBefore: page.estado,
    estadoAfter: undefined,
    ...saved,
    ...after,
  }
}
