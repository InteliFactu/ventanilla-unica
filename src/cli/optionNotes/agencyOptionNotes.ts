import { planOnlyNote } from './planOnlyNote'

/** Options of the commands of the other state bodies. */
export const agencyOptionNotes: Readonly<Record<string, string>> = {
  'cirbe informe email': 'address that is told when the report is ready',
  'cirbe informe nacimiento': 'date of birth, DD-MM-YYYY',
  'dgsfp acuses registro': 'only the receipt with this exact registry number',
  'dgsfp reclamacion acciones-judiciales':
    'text about legal action already taken',
  'dgsfp reclamacion anexo': 'path of the PDF of an annex',
  'dgsfp reclamacion condiciones': 'path of the PDF of the policy',
  'dgsfp reclamacion declaro-no-litigio':
    'si to declare that the complaint is not pending before a court or another body',
  'dgsfp reclamacion detalle-entidad':
    'more detail about the insurer or distributor',
  'dgsfp reclamacion entidad': 'name of the insurer or distributor',
  'dgsfp reclamacion escrito': 'path of the PDF of the complaint',
  'dgsfp reclamacion fecha-sac':
    'date of the complaint to the customer service of the entity, YYYY-MM-DD',
  'dgsfp reclamacion nif-entidad': 'NIF of the insurer or distributor',
  'dgsfp reclamacion poblacion': 'town',
  'dgsfp reclamacion sac':
    'path of the PDF that proves the complaint to the customer service',
  'dgt domicilio confirmar': planOnlyNote,
  'dgt domicilio planta': 'floor',
  'dgt vehiculos detalle': 'si to read the detail of each vehicle',
  'ine asignar aviso-correo':
    'si to get an e-mail when each questionnaire opens',
  'ine asignar clave': 'contraseña printed on the INE letter',
  'ine asignar orden': 'number printed on the INE letter, such as 1000000001I',
  'justicia antecedentes-penales confirmar':
    'not available: the request is paid, so the command only shows its plan',
  'justicia documentos expediente':
    'index of the expediente, as `justicia expedientes` prints it',
  'nic correo email': 'new address of the contact',
  'nic correo identificador':
    'ES-NIC identifier of the contact, such as 1000AA1-ESNIC-F5',
  'placsp estado email': 'address to look for',
  'placsp pregunta confirmar': planOnlyNote,
  'placsp pregunta expediente': 'number of the tender',
  'placsp pregunta texto-file':
    'path of the file with the text of the question',
  'rolece solicitud comunidad': 'autonomous community, such as Extremadura',
  'rolece solicitud email': 'address the registry writes to',
  'rolece solicitud email-solicitante':
    'address of the applicant; the one of --email by default',
  'rolece solicitud escritura': 'path of the PDF of the deed of incorporation',
  'rolece solicitud poderes': 'path of the PDF of the powers of attorney',
  'rolece solicitud provincia': 'province, such as Cáceres',
  'sepe garantia-juvenil correo':
    'solicitar to send a new verification e-mail, reutilizar to use the last one',
  'sepe garantia-juvenil enlace-fichero':
    'path of the file where you write the link of the verification e-mail; empty at the start with --correo solicitar',
  'sepe garantia-juvenil inscribir':
    'si to plan an inscription instead of reading the status',
  'sepe garantia-juvenil pin-fichero':
    'path of the file where you write the code of the SMS; empty at the start with --sms solicitar',
  'sepe garantia-juvenil respuestas':
    'JSON object with the fields of steps 1 to 6; needs --inscribir si',
  'sepe garantia-juvenil sms':
    'solicitar to send a new SMS code, reutilizar to use the last one',
  'sexpe demanda captura': 'path of the saved result page, HTML in Latin-1',
}
