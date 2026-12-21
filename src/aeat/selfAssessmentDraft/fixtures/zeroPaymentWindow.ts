import { zkTestButton } from './zkTestButton'

/** A payment window whose result is to be offset ("A compensar"). */
export const zeroPaymentWindow = [
  String.raw`['zul.inp.Textbox','res',{id:'ImporteResultado',_value:'-1.109,76'},{},[]]`,
  String.raw`['zul.inp.Combobox','fdp',{id:'formasDePago',_value:'A compensar'},{},[]]`,
  zkTestButton('fe', "id:'boton',sclass:'cmd__firmarEnviar'"),
].join(' ')
