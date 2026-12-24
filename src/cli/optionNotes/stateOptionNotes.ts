import { planOnlyNote } from './planOnlyNote'

/** Options of the Seguridad Social, DEHU and Carpeta Ciudadana commands. */
export const stateOptionNotes: Readonly<Record<string, string>> = {
  'carpeta activar-avisos confirmar': planOnlyNote,
  'carpeta activar-avisos grupos':
    'levels of the groups as `carpeta avisos` prints them, separated by commas',
  'carpeta activar-avisos primer-aviso':
    'days before the date for the first notice: 2, 3, 4, 5, 7, 15, 30, 60 or 90',
  'carpeta activar-avisos segundo-aviso':
    'days for the second notice: 1 or one of the same list, fewer than --primer-aviso',
  'carpeta confirmar-email enlace':
    'link of the confirmation e-mail, or its hashToken',
  'carpeta demanda-empleo fecha':
    'day to look at, DD/MM/YYYY; today by default',
  'carpeta email email': 'address that receives the alerts',
  'carpeta registros desde':
    'first day, DD/MM/YYYY; the last 30 days by default',
  'carpeta registros hasta': 'last day, DD/MM/YYYY; today by default',
  'carpeta registros registro': 'only the entry with this registry number',
  'dehu agregar-email email': 'address to add',
  'dehu comparecer id':
    'identifiers of pending notifications, separated by commas',
  'dehu comunicaciones id': 'only these identifiers, separated by commas',
  'dehu documentos id': 'only these identifiers, separated by commas',
  'dehu list state': 'pending (default), realized or all',
  'dehu quitar-email email': 'address to remove',
  'dehu verificar-email codigo': 'code DEHU mailed to the address',
  'dehu verificar-email email': 'address to confirm',
  'tgss adjuntar confirmar': planOnlyNote,
  'tgss adjuntar documento': 'path of the PDF to attach',
  'tgss adjuntar expediente': 'number of the expediente',
  'tgss adjuntar tipo': '1006 (communication), 1010 (receipt) or 1008 (other)',
  'tgss alta fecha': 'day the report is about, DD/MM/YYYY',
  'tgss aplazamiento confirmar': planOnlyNote,
  'tgss aplazamiento documento': 'path of the PDF of the SEPA mandate',
  'tgss aplazamiento garantia': 'exenta, the only one supported',
  'tgss aplazamiento plazos': 'monthly instalments, 1 to 60',
  'tgss bases ejercicio': 'year, four digits; this year by default',
  'tgss contacto correo': 'new e-mail address',
  'tgss contacto fijo': 'new landline, nine digits',
  'tgss contacto movil': 'new mobile, nine digits',
  'tgss corriente entidad':
    'NIF of the contracting body; for licitacion and licitacion-fecha',
  'tgss corriente fecha': 'DD/MM/YYYY; for the kinds that end in -fecha',
  'tgss corriente tipo':
    'generico, licitacion, subvenciones, articulo-42, sin-deuda-fecha, licitacion-fecha or subvenciones-fecha',
  'tgss deuda tipo': 'detallado (default) or total',
  'tgss domicilio bis': 'bis of the street number',
  'tgss domicilio bloque': 'block',
  'tgss domicilio confirmar': planOnlyNote,
  'tgss domicilio escalera': 'stair',
  'tgss domicilio piso': 'floor',
  'tgss domicilio tipo-via': 'AV, CL, CT, PP, PZ or ZZ',
  'tgss vida-laboral desde': 'first day, DD/MM/YYYY',
  'tgss vida-laboral hasta': 'last day, DD/MM/YYYY; today by default',
}
