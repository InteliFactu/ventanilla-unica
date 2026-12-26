import type { InactivityRequest } from './types/InactivityRequest'

/** The steps `aeat inactividad` would run; plan mode sends no request at all. */
export const planInactivity = (
  request: InactivityRequest,
): readonly string[] => [
  `GET BU36-M036/MOD036/index.zul: a fresh 036 for ${request.nif} (refused unless the form names it).`,
  `Tick casilla 140 (dejar de ejercer todas las actividades, entidad inactiva), casilla 141 fecha efectiva del cese ${request.fecha}.`,
  `Sign in ${request.lugar} as ${request.firmado} (${request.calidad}).`,
  'Validar declaración: any AEAT error stops here, before the signature.',
  'Firmar y Enviar, accept the submission and echo onPresenvali: the 036 is filed. The AEAT guide says an inactive entity has every obligation ended except the Impuesto sobre Sociedades and the IVA returns.',
]
