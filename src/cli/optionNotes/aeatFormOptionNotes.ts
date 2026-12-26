/** Options of the modelo 036 commands and of the ones that build or file a return at the AEAT. */
export const aeatFormOptionNotes: Readonly<Record<string, string>> = {
  'aeat actividades actividades':
    "'tipo;seccion;epigrafe;descripcion' as the AEAT activity finder gives them, several separated by |",
  'aeat actividades calidad':
    'capacity of who signs: Representante, Apoderado, Interesado (default) or Sucesor',
  'aeat actividades fecha': 'start date of the activities, DD/MM/YYYY',
  'aeat actividades firmado': 'name of who signs',
  'aeat actividades municipio': 'municipality, as the 036 lists it',
  'aeat actividades provincia': 'province, as the 036 lists it',
  'aeat actividades validar':
    'si to fill the 036 and press Validar at the AEAT, filing nothing',
  'aeat baja calidad':
    'capacity of who signs: Representante, Apoderado, Interesado or Sucesor',
  'aeat baja causa': 'disolucion or otras',
  'aeat baja fecha': 'effective date, DD/MM/YYYY',
  'aeat baja firmado': 'name of who signs',
  'aeat baja sucesores':
    "'NIF;Nombre;porcentaje;cuota' of each successor, several separated by |",
  'aeat baja validar':
    'si to fill the 036 and press Validar at the AEAT, filing nothing',
  'aeat domicilio calidad':
    'capacity of who signs: Representante, Apoderado, Interesado or Sucesor',
  'aeat domicilio complemento': 'rest of the address, such as the floor',
  'aeat domicilio domicilio': 'address to change: fiscal (default) or social',
  'aeat domicilio firmado': 'name of who signs',
  'aeat domicilio referencia-catastral':
    '20 letters or digits; needed for the fiscal address',
  'aeat domicilio tipo-numero': 'kind of number, NUMERO by default',
  'aeat domicilio via':
    'street name; it must match only one street of the postcode',
  'aeat inactividad calidad':
    'capacity of who signs: Representante (default), Apoderado, Interesado or Sucesor',
  'aeat inactividad fecha': 'date all the activities stopped, DD/MM/YYYY',
  'aeat inactividad firmado': 'name of the representative who signs',
  'aeat inactividad validar':
    'si to fill the 036 and press Validar at the AEAT, filing nothing',
  'aeat informativa fichero': 'path of the BOE file of the return',
  'aeat informativa periodo': '0A for the year (default), 1T to 4T or 01 to 12',
  'aeat modelo111 actividades':
    'professional income as count/gross/withheld, such as 1/100,00/15,00',
  'aeat modelo111 anterior':
    'result of the previous return; goes with --complementaria',
  'aeat modelo111 complementaria':
    '13-digit reference (111...) of the return it supplements; goes with --anterior',
  'aeat modelo111 nif': 'NIF of the declarant',
  'aeat modelo111 nombre': 'name of the declarant',
  'aeat modelo111 out': 'path of the file to write',
  'aeat modelo111 periodo': '1T to 4T or 01 to 12',
  'aeat modelo111 trabajo':
    'employment income as count/gross/withheld, such as 1/100,00/15,00',
  'aeat modelo190 complementaria':
    '13-digit reference (190...) of the return it supplements',
  'aeat modelo190 contacto': 'name of the contact person',
  'aeat modelo190 datos': 'path of the CSV with one perceptor per line',
  'aeat modelo190 nif': 'NIF of the declarant',
  'aeat modelo190 nombre': 'name of the declarant',
  'aeat modelo190 out': 'path of the file to write',
  'aeat presentar-autoliquidacion aplazamiento':
    'si to file it as a recognised debt with a deferral request',
  'aeat presentar-autoliquidacion nrc': 'NRC of the payment already made',
  'aeat presentar111 fichero': 'path of the file `aeat modelo111` wrote',
  'aeat presentar111 nrc': 'NRC of the payment already made',
  'aeat presentar200 fichero':
    'path of the .200 file the AEAT web form exports',
  'aeat presentar232 fichero':
    'path of the .232 file the AEAT web form exports',
}
