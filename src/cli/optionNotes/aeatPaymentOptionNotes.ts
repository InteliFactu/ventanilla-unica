/** Options of the AEAT commands about debts and payments. */
export const aeatPaymentOptionNotes: Readonly<Record<string, string>> = {
  'aeat carta-pago clave':
    'clave de liquidación of the debt, as `aeat deudas` prints it',
  'aeat carta-pago importe': 'part of the debt to pay, such as 100,00',
  'aeat pagar cert-obligado':
    'PEM certificate of the NIF that owes, to check its payments; goes with --key-obligado',
  'aeat pagar justificante':
    '13-character number printed on the payment letter',
  'aeat pagar key-obligado': 'PEM key of --cert-obligado',
  'aeat pagar modelo': '002, 004, 008, 010, 031, 032, 060, 061 or 069',
  'aeat pagar nif': 'NIF that owes the payment',
  'aeat pagar-autoliquidacion modelo': '111 or 303',
  'aeat pagar-autoliquidacion periodo': '1T to 4T or 01 to 12',
  'aeat resolucion-aplazamiento acuerdo': 'number of the deferral decision',
  'aeat solicitar-aplazamiento deuda':
    'clave de liquidación of the debt: A and 16 digits',
  'aeat solicitar-aplazamiento importe': 'amount of the debt, such as 427,66',
  'aeat solicitar-aplazamiento plazos': 'monthly instalments, 1 to 24',
  'aeat solicitar-aplazamiento primer-plazo':
    'date of the first instalment, DD-MM-YYYY, on a 5th or a 20th',
}
