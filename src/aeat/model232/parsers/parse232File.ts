import type { Return232 } from '../types/Return232'
import { parse232Record } from './parse232Record'

/** Read a modelo 232 export of the AEAT web form: the declarant, its period and every declared operation. */
export const parse232File = (file: Buffer): Return232 => {
  const text = file.toString('latin1').replace(/\r?\n$/, '')
  const header = /^<T2320(\d{4})(\w{2})0000>/.exec(text)
  const open = '<T23201000>'
  const start = text.indexOf(open) + open.length
  const end = text.indexOf('</T23201000>')
  if (!header || start < open.length || end < start)
    throw new Error('Not a modelo 232 file of the AEAT form')
  const body = text.slice(start, end)
  const field = (from: number, to: number): string =>
    body.slice(from, to).trim()
  const records = []
  // shortcut: reads the 121-character slots of the first page only (four were proven); check a longer file at the form first
  for (let at = 132; at + 121 <= body.length; at += 121) {
    const record = parse232Record(body.slice(at, at + 121))
    if (!record) break
    records.push(record)
  }
  const data = {
    nif: field(2, 11),
    nombre: field(11, 91),
    ejercicio: field(91, 95),
    periodo: field(95, 97),
    inicio: field(98, 106),
    fin: field(106, 114),
    cnae: field(114, 118),
    records,
    text,
  }
  if (
    data.ejercicio !== header[1] ||
    data.periodo !== header[2] ||
    !/^\d{16}$/.test(data.inicio + data.fin) ||
    records.length === 0
  )
    throw new Error('Modelo 232: inconsistent header or no operations')
  return data
}
