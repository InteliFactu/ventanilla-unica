import type { HtmlForm } from '../../../../html/types/HtmlForm'
import type { HttpClient } from '../../../../http/types/HttpClient'

/**
 * THE ACT: submit the confirmation screen with the three "firma básica"
 * fields. Basic signature signs nothing locally: the certificate-authenticated
 * session is the signature, plus the apoderado's NIF and name typed into the
 * form. From this answer on the power is accepted.
 */
export const postPowerSignature = async (
  client: HttpClient,
  form: HtmlForm,
  screenUrl: string,
): Promise<string> => {
  const response = await client.request(form.action, {
    method: 'POST',
    referer: screenUrl,
    form: {
      ...form.fields,
      FIRNIF: form.fields['fNifApoderado'] ?? '',
      FIRNOMBRE: form.fields['fNombreApoderado'] ?? '',
      FIR: 'FirmaBasica',
    },
  })
  if (response.status !== 200)
    throw new Error(
      `AEAT: the apoderamiento signature answered HTTP ${String(response.status)}`,
    )
  return response.text
}
