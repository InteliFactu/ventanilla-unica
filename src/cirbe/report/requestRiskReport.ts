import { defaultSleep } from '../../dehu/documents/defaultSleep'
import type { Sleep } from '../../dehu/documents/types/Sleep'
import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import { postCirbe } from '../fetchers/postCirbe'
import { nextExecutionKey } from '../mappers/nextExecutionKey'
import { readDatoValues } from '../parsers/readDatoValues'
import { readErrorFlags } from '../parsers/readErrorFlags'
import { readFlowState } from '../parsers/readFlowState'
import { readTag } from '../parsers/readTag'
import { cirbeUrls } from '../session/cirbeUrls'
import { openCirbeSession } from '../session/openCirbeSession'
import type { CirbeReportResult } from '../types/CirbeReportResult'
import type { RiskReportQuery } from '../types/RiskReportQuery'
import { assertRiskReportQuery } from '../validators/assertRiskReportQuery'
import { acceptPrivacyConditions } from './fetchers/acceptPrivacyConditions'
import { submitReportRequest } from './fetchers/submitReportRequest'
import { listRequestsAfterSubmit } from './listRequestsAfterSubmit'

/**
 * Ask the Banco de España for the holder's own CIRBE risk report ("Petición de
 * informe") for the latest period the portal offers. Success is the
 * `PeticionInformeRiesgo#Informacion` screen; a `Final_Operacion` without
 * errors means the flow died silently. The report resolves asynchronously
 * (observed 14 minutes to 2 hours by day, about 06:15 the next morning for a night request); `cirbe estado --out` downloads it.
 */
export const requestRiskReport = async (
  client: HttpClient,
  query: RiskReportQuery,
  sleep: Sleep = defaultSleep,
): Promise<CirbeReportResult> => {
  const settleMs = 5000
  assertRiskReportQuery(query)
  await openCirbeSession(client)
  const start = await postCirbe(client, cirbeUrls.requestFlow)
  const state = readFlowState(start.text, 'PeticionInformeRiesgo')
  const firstKey = state.executionKey ?? 'e1s1'
  await acceptPrivacyConditions(client, state, firstKey)
  const executionKey = nextExecutionKey(firstKey)
  const accepted = await guardAct(
    'the report request may or may not be registered; check `cirbe estado` before asking again',
    async () => submitReportRequest(client, { state, executionKey, query }),
  )
  const presentationState = readTag(accepted.text, 'EstadoPresentacion')
  const registered = presentationState?.endsWith('#Informacion') ?? false
  await sleep(settleMs)
  const { requests, notes } = await listRequestsAfterSubmit(client)
  return {
    registered,
    presentationState,
    periodo: readDatoValues(start.text, 'Periodo').find((value) => value),
    errors: readErrorFlags(accepted.text),
    requests,
    notes: [
      ...(registered
        ? []
        : [
            'the portal did not confirm the request; check `cirbe estado` before asking again',
          ]),
      ...notes,
      'the report resolves asynchronously (observed 14 minutes to 2 hours by day, about 06:15 the next morning for a night request); download it with `cirbe estado --out <dir>` within 20 days of resolution',
    ],
  }
}
