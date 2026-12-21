import { positivePaymentWindow } from './positivePaymentWindow'

/** A positive payment window that lists the debt-recognition-with-deferral forma de pago. */
export const deferrablePaymentWindow = [
  positivePaymentWindow,
  String.raw`['zul.inp.Comboitem','cia',{cssflex:false,label:'A ingresar'},{},[]]`,
  String.raw`['zul.inp.Comboitem','cap',{cssflex:false,label:'Reconocimiento de deuda con solicitud de aplazamiento'},{},[]]`,
].join(' ')
