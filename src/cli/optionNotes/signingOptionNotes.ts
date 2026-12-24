/** Options of the commands that work on local files. */
export const signingOptionNotes: Readonly<Record<string, string>> = {
  'calendario fiscal ejercicio': 'calendar year of the deadlines, four digits',
  'calendario fiscal modelo': 'only this form, such as 303',
  'calendario fiscal periodo': 'only this period, as the calendar prints it',
  'face preparar in': 'path of the invoice in Facturae XML',
  'face preparar out': 'path of the signed .xsig to write',
  'firmar pdf campo': 'name of the signature field',
  'firmar pdf contacto': 'contact data that go in the signature',
  'firmar pdf motivo': 'reason that goes in the signature',
  'firmar pdf out': 'path of the signed PDF to write',
  'firmar pdf pagina':
    'page of the visible signature, from 1; -1 is the last one',
  'firmar pdf posicion':
    'corners of the visible signature in points: llx,lly,urx,ury',
  'firmar pdf sello': 'what --tsa stamps: firma (default), documento or ambos',
  'firmar pdf texto': 'text of the visible signature',
  'firmar pdf visible': 'si to draw the signature on the page',
  'firmar xml modo':
    'enveloped (default), enveloping, detached or internally-detached',
  'firmar xml out': 'path of the signed XML to write',
  'firmar xml politica': 'signature policy: facturae, age or ninguna (default)',
  'validar fichero-boe fichero': 'path of the BOE file to check',
  'validar nif nif': 'NIF to check',
}
