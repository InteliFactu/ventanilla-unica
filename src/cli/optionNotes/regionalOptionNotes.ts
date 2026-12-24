import { planOnlyNote } from './planOnlyNote'

/** Options of the commands of the regional and local administrations and of Rayuela. */
export const regionalOptionNotes: Readonly<Record<string, string>> = {
  'caceres aportar referencia':
    'AÑO/NUMERO of the file, or the ENT... number of the registry entry',
  'caceres aportar tipos':
    'type code of each document, separated by commas, such as DECL,ALTER',
  'caceres certificado-padron tipo':
    'individual (default), historico or colectivo',
  'caceres instancia confirmar': planOnlyNote,
  'caceres instancia filas':
    'row of the form for each document, by name or DocReq id, separated by |',
  'caceres instancia representado':
    'NIF of who you represent, one of those the form offers',
  'caceres procedimiento dboid': '22-digit id of the procedure',
  'caceres tramite asunto': 'subject of the writ, up to 2500 characters',
  'caceres tramite campos':
    'JSON object with the fields of the form, every value a string',
  'caceres tramite dboid':
    '22-digit id of the procedure, the one `caceres procedimiento` takes',
  'caceres tramite slots':
    'slot of each document, all different, separated by commas',
  'junta alta-terceros iban': 'Spanish IBAN where the Junta will pay',
  'junta aportar expediente':
    'AÑO/NUMERO of the open file, such as 2099/00002D',
  'junta carpeta-comparecer id': 'number of the pending notification',
  'junta carpeta-completar comunidad':
    'code of the autonomous community, as the form offers it',
  'junta carpeta-completar municipio':
    'code of the municipality, as the form offers it',
  'junta carpeta-completar provincia':
    'code of the province, as the form offers it',
  'junta carpeta-descargar id': 'number of the notification already accepted',
  'junta carpeta-expedientes desde':
    'first day, DD/MM/YYYY; the last 365 days by default',
  'junta carpeta-expedientes hasta': 'last day, DD/MM/YYYY; today by default',
  'junta justificante csv': 'CSV of the registry entry',
  'junta justificante nif': 'NIF of the person who filed it',
  'junta justificante registro': 'number of the registry entry',
  'junta pagos ejercicio': 'year, four digits; this year by default',
  'junta presentar destino':
    'DIR3 code of the addressee unit, such as A11030071',
  'oargt recibos importes':
    'hoy to add the amount of today for each receipt in enforced collection',
  'oargt recibos include': 'paid to add the receipts already paid',
  'rayuela calificaciones curso': 'academic year, 2025 or 2025-2026',
  'rayuela mensajes bandeja':
    'REC for the inbox (default) or ENV for the sent box',
  'rayuela mensajes desde-id': 'only the messages with a greater id',
  'rayuela responder id': 'number of the message to answer',
  'rayuela responder texto': 'text of the reply',
}
