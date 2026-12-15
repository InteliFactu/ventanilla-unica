import type { SignupSource } from '../types/SignupSource'

/**
 * The company sign-up for the information service (`PROPIEDAD`, the one with
 * the prepaid wallet), read from the form's field names: the page keeps the
 * inputs of the three requester types side by side and the browser submits
 * the visible ones. The representative is the certificate holder; the
 * contact is the same person (`sameContactInfo`). The password and the
 * captcha are added at submission only.
 */
export const mapSignupFields = ({
  query,
  holder,
  sociedad,
  page,
  place,
}: SignupSource): Record<string, string> => {
  const [type] = sociedad.typesAllowed
  if (sociedad.typesAllowed.length !== 1 || type === undefined)
    throw new Error(
      `registradores: the sede allows ${String(sociedad.typesAllowed.length)} company types for ${holder.nifSociedad}; this command needs exactly one`,
    )
  if (!sociedad.cargosAllowed.some((cargo) => cargo.code === query.cargo))
    throw new Error(
      `--cargo must be one of ${sociedad.cargosAllowed.map((cargo) => cargo.code).join(', ')}`,
    )
  return {
    _csrf: page.csrf,
    similarNameAEAT: 'false',
    flowControlTypeId: '',
    legacyUserServices: 'PROPIEDAD',
    solicitanteType: 'COMPANY',
    'company.identificationType': 'NIF',
    'company.identificationNumber': holder.nifSociedad,
    'company.denomination': sociedad.name,
    'company.type': type.code,
    'company.email': query.correo,
    'company.phone': query.telefono,
    'billingData.country': '108',
    'billingData.address': query.direccion,
    'billingData.cp': query.codigoPostal,
    'billingData.province': place.provinceCode,
    'billingData.townId': place.townCode,
    'billingData.irpfRetentionEmp': String(query.irpfRetention),
    identificationType: 'NIF',
    identificationNumber: holder.idNif,
    name: holder.nombre,
    primaryLastName: holder.apellido1,
    secondLastName: holder.apellido2,
    'company.cargo': query.cargo,
    email: query.correo,
    phone: query.telefono,
    sameContactInfo: 'true',
    _sameContactInfo: 'on',
    nickname: query.usuario,
  }
}
