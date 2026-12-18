import { euros232 } from '../mappers/euros232'
import type { Record232 } from '../types/Record232'

/** One 121-character operation slot of the `<T23201000>` block, or undefined when its NIF is blank. */
export const parse232Record = (slot: string): Record232 | undefined => {
  if (slot.slice(0, 9).trim() === '') return undefined
  const field = (from: number, to: number): string =>
    slot.slice(from, to).trim()
  const record = {
    nif: field(0, 9),
    fj: field(15, 16),
    nombre: field(16, 96),
    vinculacion: field(96, 97),
    provincia: field(97, 99),
    tipo: field(99, 101),
    ingresoPago: field(101, 102),
    metodo: field(102, 104),
    importe: euros232(slot.slice(104, 121)),
  }
  if (
    !record.nif ||
    !/^[FO]$/.test(record.fj) ||
    !/^\d{4}$/.test(record.provincia + record.tipo) ||
    !/^[IP]$/.test(record.ingresoPago) ||
    !/^1[A-F]$/.test(record.metodo)
  )
    throw new Error('Modelo 232: malformed operation record')
  return record
}
