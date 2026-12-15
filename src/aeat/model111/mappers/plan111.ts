import type { Return111 } from '../types/Return111'

export const plan111 = (
  data: Return111,
  signer: string,
): Readonly<Record<string, string | boolean | undefined>> => ({
  nif: data.nif,
  nombre: data.nombre,
  signer,
  ejercicio: data.ejercicio,
  periodo: data.periodo,
  previous: data.complementaria,
  validated: true,
  exportedPageMatches: true,
  result: data.result,
  paymentType: 'A ingresar',
  nrcField: 'T1_NRC',
})
