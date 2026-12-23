import type { HttpClient } from '../../http/types/HttpClient'
import { registradoresHeaders } from '../session/registradoresHeaders'
import { notificationsUrls } from './notificationsUrls'
import type { RegistradoresActingUser } from './types/RegistradoresActingUser'

/** `select-represented`: set who this session acts as. It changes nothing outside the session. */
export const chooseActingUser = async (
  client: HttpClient,
  user: RegistradoresActingUser,
): Promise<void> => {
  // The login already acts as the holder (`ESPORADICO`).
  if (user.tipo === 'ESPORADICO') return
  const response = await client.request(notificationsUrls.chooseActingUser, {
    method: 'POST',
    body: JSON.stringify({
      selectedValue: user.id,
      selectedValueId: user.identificationNumber,
      isSporadic: user.tipo !== 'ABONADO',
    }),
    headers: { ...registradoresHeaders, 'Content-Type': 'application/json' },
  })
  if (response.status !== 200)
    throw new Error(
      `registradores: the sede did not let the certificate act as ${user.nombre} (HTTP ${String(response.status)})`,
    )
}
