import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import type { DgsfpRegisterAnswer } from '../types/DgsfpRegisterAnswer'
import type { DgsfpRegisterRequest } from '../types/DgsfpRegisterRequest'
import { callDgsfpService } from './callDgsfpService'

/**
 * The legal act: `registrarPresentacionTelematica` with the signed request
 * document. The page treats an empty answer as a failure, so does this; a lost or unreadable
 * answer leaves the outcome unknown and says so.
 */
export const registerComplaint = async (
  client: HttpClient,
  digest: string,
  request: DgsfpRegisterRequest,
): Promise<DgsfpRegisterAnswer> => {
  return guardAct(
    'DGSFP: the complaint may or may not be registered; check `dgsfp acuses` before filing it again',
    async () => {
      const answer = (await callDgsfpService(
        client,
        digest,
        'RestService.svc/registrarPresentacionTelematica',
        request,
      )) as DgsfpRegisterAnswer | null
      if (!answer?.numRegistro)
        throw new Error('the sede answered without a registry number')
      return answer
    },
  )
}
