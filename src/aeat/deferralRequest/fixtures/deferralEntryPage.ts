/** A synthetic identification step of the AEAT deferral form. */
export const deferralEntryPage = (nif: string): string => `
<form id='altasolinorec' method='post'>
<input type='hidden' id='fAccion' name='fAccion' value='cinialtanr' />
<input type='hidden' id='nifdeudor' name='nifdeudor' value='${nif}' />
<input type='hidden' id='ncodiobli' name='ncodiobli' value='3030' />
<input type='submit' id='aceptar' name='aceptar' value='Aceptar' />
</form>`
