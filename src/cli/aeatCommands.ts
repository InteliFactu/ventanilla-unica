import { aeatAceptarApoderamiento } from './commands/aeatAceptarApoderamiento'
import { aeatActividades } from './commands/aeatActividades'
import { aeatApoderamientos } from './commands/aeatApoderamientos'
import { aeatAportar } from './commands/aeatAportar'
import { aeatBaja } from './commands/aeatBaja'
import { aeatBajaInformativa } from './commands/aeatBajaInformativa'
import { aeatBorradorAutoliquidacion } from './commands/aeatBorradorAutoliquidacion'
import { aeatCartaPago } from './commands/aeatCartaPago'
import { aeatCertificadoCensal } from './commands/aeatCertificadoCensal'
import { aeatCertificadoCorriente } from './commands/aeatCertificadoCorriente'
import { aeatCita } from './commands/aeatCita'
import { aeatClaveContacto } from './commands/aeatClaveContacto'
import { aeatComparecer } from './commands/aeatComparecer'
import { aeatContacto } from './commands/aeatContacto'
import { aeatCotejo } from './commands/aeatCotejo'
import { aeatDatosFiscales } from './commands/aeatDatosFiscales'
import { aeatDeclaraciones } from './commands/aeatDeclaraciones'
import { aeatDeudas } from './commands/aeatDeudas'
import { aeatDomicilio } from './commands/aeatDomicilio'
import { aeatEscrito } from './commands/aeatEscrito'
import { aeatExpedientes } from './commands/aeatExpedientes'
import { aeatInactividad } from './commands/aeatInactividad'
import { aeatInformativa } from './commands/aeatInformativa'
import { aeatInformativas } from './commands/aeatInformativas'
import { aeatModelo111 } from './commands/aeatModelo111'
import { aeatModelo190 } from './commands/aeatModelo190'
import { aeatPagar } from './commands/aeatPagar'
import { aeatPagarAutoliquidacion } from './commands/aeatPagarAutoliquidacion'
import { aeatPagos } from './commands/aeatPagos'
import { aeatPresentar111 } from './commands/aeatPresentar111'
import { aeatPresentar200 } from './commands/aeatPresentar200'
import { aeatPresentar232 } from './commands/aeatPresentar232'
import { aeatPresentarAutoliquidacion } from './commands/aeatPresentarAutoliquidacion'
import { aeatPresentarDeclaracion } from './commands/aeatPresentarDeclaracion'
import { aeatResolucionAplazamiento } from './commands/aeatResolucionAplazamiento'
import { aeatSolicitarAplazamiento } from './commands/aeatSolicitarAplazamiento'
import { aeatValidarAutoliquidacion } from './commands/aeatValidarAutoliquidacion'
import { aeatValidarDeclaracion } from './commands/aeatValidarDeclaracion'
import type { Command } from './types/Command'

/** AEAT command registration. */
export const aeatCommands: readonly Command[] = [
  aeatActividades,
  aeatAceptarApoderamiento,
  aeatApoderamientos,
  aeatAportar,
  aeatBaja,
  aeatBajaInformativa,
  aeatBorradorAutoliquidacion,
  aeatCartaPago,
  aeatCertificadoCensal,
  aeatCertificadoCorriente,
  aeatCita,
  aeatClaveContacto,
  aeatComparecer,
  aeatContacto,
  aeatCotejo,
  aeatDatosFiscales,
  aeatDeclaraciones,
  aeatDeudas,
  aeatDomicilio,
  aeatEscrito,
  aeatExpedientes,
  aeatInactividad,
  aeatInformativa,
  aeatInformativas,
  aeatModelo111,
  aeatPagarAutoliquidacion,
  aeatPresentar111,
  aeatPresentar200,
  aeatPresentar232,
  aeatModelo190,
  aeatPagar,
  aeatPagos,
  aeatPresentarAutoliquidacion,
  aeatPresentarDeclaracion,
  aeatResolucionAplazamiento,
  aeatSolicitarAplazamiento,
  aeatValidarAutoliquidacion,
  aeatValidarDeclaracion,
]
