/** A synthetic data screen of the AEAT deferral form, with the structure the portal emits. */
export const deferralDataScreen = (nif: string, iban: string): string => `
<script>_fbNif="${nif}";_fbNifObligado="${nif}";_fbNombre="EMPRESA DE PRUEBA SL";</script>
<script>function returnDatosDomi() {
var iban= '${iban}';
}</script>
<form id='altasolinorec' method='post' action="https://www1.agenciatributaria.gob.es/wlpl/inwinvoc/es.aeat.dit.adu.sraf.solicitud.SolAccionW">
<input type='hidden' id='fAccion' name='fAccion' value='cclatanr' />
<input type='hidden' id='nifdeudor' name='nifdeudor' value='${nif}' />
<input type='hidden' id='ncodiobli' name='ncodiobli' value='3030' />
<input type='hidden' id='kliq' name='kliq' value='' />
<input type='hidden' id='valorRbotonCapturaPerio' name='valorRbotonCapturaPerio' value='M' />
<input type='radio' id='valorRbotonCapturaGara0' name='valorRbotonCapturaGara' value='EX' checked='checked' />
<input type='radio' id='valorRbotonCapturaGara1' name='valorRbotonCapturaGara' value='GA1' />
<textarea id='motivo' name='motivo' rows='20' cols='80'>Solicito aplazamiento porque mi situación económico-financiera me impide, de forma transitoria, efectuar el pago.</textarea>
<input type='hidden' id ='FIRNIF' name='FIRNIF' value='' />
<input type='hidden' id ='FIRNOMBRE' name='FIRNOMBRE' value='' />
<input type='hidden' id ='FIR' name='FIR' value='' />
</form>`
