import { zkTestButton } from './zkTestButton'

/** A "Diálogo Firma" for a declarant, signing a page 01 of the given declaration type. */
export const signatureDialogAnswer = (
  declarant: string,
  type: string,
): string =>
  [
    String.raw`{id:'ventanaDialogoFirma'}`,
    String.raw`['zul.wgt.Label','p',{sclass:'colorAzulCorp notraducir',value:'00000000T PERSONA DE PRUEBA'},{},[]]`,
    String.raw`['zul.wgt.Label','p',{sclass:'colorAzulCorp notraducir',value:'${declarant} EMPRESA DE PRUEBA'},{},[]]`,
    String.raw`['zul.wgt.Label','d',{sclass:'dlgfir_decla',value:'<T303020251T0000><T30301000> ${type}${declarant}'},{},[]]`,
    String.raw`['zul.wgt.Checkbox','chk',{id:'chAceptar'},{},[]]`,
    zkTestButton('env', "id:'btnAceptarEnvio',sclass:'firmarEnviar'"),
  ].join(' ')
