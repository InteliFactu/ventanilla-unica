import { describe, expect, it } from 'vitest'

import { parseAntecedentesForm } from './parseAntecedentesForm'

const stepOne = `<form id="form_paso1" action="/certape/clave/guardarBorradorFormularioAP.action">
<input type="hidden" name="solicitante.datosPago.tasa" value="3.86" id="tasa"/>
<input type="hidden" name="strDatosPersonales" value="&lt;strong&gt;ANA PRUEBA&lt;/strong&gt;&amp;nbsp; con DNI/NIE n&deg; &amp;nbsp;&lt;strong&gt;00000000T&lt;/strong&gt;" id="strDatosPersonales"/>
<select name="cboTipoPago" id="cboTipoPago"><option value="0">Seleccione</option><option value="pagoOnline">Pago con tarjeta</option><option value="pagoPrevio">pagoPrevio</option></select>
<select name="solicitante.datosBBDD.dsFinalidad" id="cboFinalidad"><option value="0">Seleccione</option><option value="Trabajo">Trabajo</option></select>
</form>`

describe('parseAntecedentesForm', () => {
  it('reads the holder, the tasa and the select values', () => {
    expect(parseAntecedentesForm(stepOne)).toEqual({
      holder: expect.stringContaining('ANA PRUEBA') as string,
      tasaEuros: '3.86',
      paymentTypes: ['pagoOnline', 'pagoPrevio'],
      finalidades: ['Trabajo'],
    })
  })

  it('refuses a page that is not step 1', () => {
    expect(() => parseAntecedentesForm('<p>Sesión caducada</p>')).toThrow(
      'did not open',
    )
  })
})
