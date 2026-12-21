import { zkTestButton } from './zkTestButton'

/** A payment window with a positive result ("A ingresar") and its NRC box. */
export const positivePaymentWindow = [
  String.raw`['zul.inp.Textbox','res',{id:'ImporteResultado',_value:'81,20'},{},[]]`,
  String.raw`['zul.inp.Combobox','fdp',{id:'formasDePago',_value:'A ingresar'},{},[]]`,
  String.raw`['zul.inp.Textbox','nrcw',{id:'T1_NRC'},{},[]]`,
  zkTestButton('fe', "id:'boton',sclass:'cmd__firmarEnviar'"),
].join(' ')
