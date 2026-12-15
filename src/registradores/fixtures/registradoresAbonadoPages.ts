import { htmlResponse } from '../../http/fixtures/htmlResponse'
import type { HttpResponse } from '../../http/types/HttpResponse'
import { registradoresLoginPages } from './registradoresLoginPages'
import { registradoresSamlForm } from './registradoresSamlForm'
import { registradoresSignupPage } from './registradoresSignupPage'

/** Synthetic answers of an abonado plan run, in request order: the login, the sign-up walk, the sede data, the town codes and the terms. */
export const registradoresAbonadoPages = (): HttpResponse[] => {
  const site = 'https://sede.registradores.org/site/'
  const idp =
    'https://sso.registradores.org/saml/idp/profile/redirectorpost/sso'
  const sociedad =
    '{"name":"EJEMPLO ACTIVIDADES SL","provinceCodes":[10],"valid":true,"typesAllowed":[{"code":"SOCIEDAD_NORMAL_ABCD","value":"Sociedad Limitada"}],"cargosAllowed":[{"code":"ADMINISTRADOR","value":"Administrador"}]}'
  return [
    ...registradoresLoginPages().slice(0, 3),
    htmlResponse(
      `${site}logout/certificado/alta/alta-abonado`,
      registradoresSamlForm(idp, 'SAMLRequest'),
    ),
    htmlResponse(idp, registradoresSamlForm(`${site}acs`, 'SAMLResponse')),
    htmlResponse(`${site}alta/alta-abonado/noidt`, registradoresSignupPage()),
    htmlResponse(
      'https://api-sede-pub-auth.registradores.org/sede-corpme-core/api/v1/ui-link/user-data-v2',
      '{"idNif":"00000000T","nombre":"ANA","apellido1":"EJEMPLO","apellido2":"PRUEBA","descSociedad":"EJEMPLO ACTIVIDADES SL","nifSociedad":"B00000000","isAbonated":false,"mail":"otra@example.com"}',
    ),
    htmlResponse(`${site}api/validate/sociedad`, sociedad),
    htmlResponse(`${site}api/validate/sociedad`, sociedad),
    htmlResponse(
      `${site}api/location/towns`,
      '[{"value":1,"label":"Abadía"},{"value":37,"label":"Cáceres"}]',
    ),
    {
      status: 200,
      url: 'https://sede.registradores.org/site/terminosycondiciones/pdf/terminos',
      headers: {},
      body: Buffer.from('%PDF-1.7 synthetic'),
      text: '',
    },
  ]
}
