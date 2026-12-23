import { aeatCommands } from './aeatCommands'
import { caceresCommands } from './caceresCommands'
import { carpetaCommands } from './carpetaCommands'
import { calendarioFiscal } from './commands/calendarioFiscal'
import { cirbeEstado } from './commands/cirbeEstado'
import { cirbeInforme } from './commands/cirbeInforme'
import { dgsfpAcuses } from './commands/dgsfpAcuses'
import { dgsfpBorrador } from './commands/dgsfpBorrador'
import { dgsfpReclamacion } from './commands/dgsfpReclamacion'
import { dgtContacto } from './commands/dgtContacto'
import { dgtDatos } from './commands/dgtDatos'
import { dgtDomicilio } from './commands/dgtDomicilio'
import { dgtSanciones } from './commands/dgtSanciones'
import { dgtVehiculos } from './commands/dgtVehiculos'
import { facePreparar } from './commands/facePreparar'
import { firmarPdf } from './commands/firmarPdf'
import { firmarXml } from './commands/firmarXml'
import { inssContacto } from './commands/inssContacto'
import { justiciaAntecedentesPenales } from './commands/justiciaAntecedentesPenales'
import { justiciaDocumentos } from './commands/justiciaDocumentos'
import { justiciaExpedientes } from './commands/justiciaExpedientes'
import { nicCorreo } from './commands/nicCorreo'
import { oargtDatosContacto } from './commands/oargtDatosContacto'
import { oargtLiquidaciones } from './commands/oargtLiquidaciones'
import { oargtRecibos } from './commands/oargtRecibos'
import { placspEstado } from './commands/placspEstado'
import { placspPregunta } from './commands/placspPregunta'
import { registradoresAltaAbonado } from './commands/registradoresAltaAbonado'
import { registradoresCargarCartera } from './commands/registradoresCargarCartera'
import { registradoresComparecer } from './commands/registradoresComparecer'
import { registradoresNota } from './commands/registradoresNota'
import { registradoresNotificaciones } from './commands/registradoresNotificaciones'
import { roleceEstado } from './commands/roleceEstado'
import { roleceSolicitud } from './commands/roleceSolicitud'
import { sepeCertificado } from './commands/sepeCertificado'
import { sepeGarantiaJuvenil } from './commands/sepeGarantiaJuvenil'
import { sepePrestacion } from './commands/sepePrestacion'
import { sesContacto } from './commands/sesContacto'
import { sexpeDemanda } from './commands/sexpeDemanda'
import { teaExpedientes } from './commands/teaExpedientes'
import { validarFicheroBoe } from './commands/validarFicheroBoe'
import { validarNif } from './commands/validarNif'
import { dehuCommands } from './dehuCommands'
import { ineCommands } from './ineCommands'
import { juntaCommands } from './juntaCommands'
import { rayuelaCommands } from './rayuelaCommands'
import { regCommands } from './regCommands'
import { tgssCommands } from './tgssCommands'
import type { Command } from './types/Command'

export const commandRegistry: readonly Command[] = [
  ...aeatCommands,
  ...tgssCommands,
  inssContacto,
  ...dehuCommands,
  ...carpetaCommands,
  oargtRecibos,
  oargtLiquidaciones,
  oargtDatosContacto,
  teaExpedientes,
  ...juntaCommands,
  ...caceresCommands,
  ...ineCommands,
  sepePrestacion,
  sepeCertificado,
  sepeGarantiaJuvenil,
  sesContacto,
  sexpeDemanda,
  cirbeInforme,
  cirbeEstado,
  roleceEstado,
  roleceSolicitud,
  placspEstado,
  placspPregunta,
  dgsfpAcuses,
  dgsfpBorrador,
  dgsfpReclamacion,
  dgtDatos,
  dgtSanciones,
  dgtVehiculos,
  dgtContacto,
  dgtDomicilio,
  justiciaExpedientes,
  justiciaDocumentos,
  justiciaAntecedentesPenales,
  nicCorreo,
  registradoresNota,
  registradoresAltaAbonado,
  registradoresCargarCartera,
  registradoresNotificaciones,
  registradoresComparecer,
  ...regCommands,
  ...rayuelaCommands,
  facePreparar,
  firmarPdf,
  firmarXml,
  validarFicheroBoe,
  validarNif,
  calendarioFiscal,
]
