/** Options of the Registradores and Registro Electrónico General commands. */
export const registryOptionNotes: Readonly<Record<string, string>> = {
  'reg organismos buscar': 'text to look for in the name of the unit',
  'reg presentar expone': 'facts of the writ',
  'reg presentar organismo':
    'DIR3 code of the addressee, as `reg organismos` prints it',
  'reg presentar solicita': 'what the writ asks for',
  'reg registro uuid': 'uuid of the entry, as `reg registros` prints it',
  'registradores alta-abonado captcha':
    'answer of the reCAPTCHA you solve in a browser; needed with --confirmar si',
  'registradores alta-abonado cargo':
    'code of your post in the company, one of those the sede offers',
  'registradores alta-abonado irpf':
    'si or no: whether the company withholds IRPF',
  'registradores alta-abonado usuario':
    'user name to create, 3 to 15 letters, digits, spaces or _ . , -',
  'registradores cargar-cartera cartera':
    'UUID of the wallet; needed with --confirmar si',
  'registradores cargar-cartera importe': 'whole euros to load',
  'registradores comparecer usuario':
    'user to act as, one of those the sede offers',
  'registradores nota codigo-postal':
    'postcode of the bill, five digits; needed with --confirmar si',
  'registradores nota direccion':
    'address of the bill; needed with --confirmar si',
  'registradores nota irpf':
    'si (default) or no: whether the company withholds IRPF',
  'registradores nota nif': 'NIF of the company the nota is about',
  'registradores nota segmentos':
    'parts to order, separated by commas: capital, administradores (default), actos, libros',
  'registradores notificaciones id':
    'only these identifiers, separated by commas',
  'registradores notificaciones usuario':
    'user to act as; one with pending notifications by default',
}
