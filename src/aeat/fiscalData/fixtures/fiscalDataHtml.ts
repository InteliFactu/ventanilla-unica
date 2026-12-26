/** A fiscal data page with invented data, reduced to the markup the parser reads. */
export const fiscalDataHtml = `
<h2 class='seccionSalida'>DATOS IDENTIFICATIVOS</h2>
<table class=' celdasConBorde' id='TablaNif' title='DATOS IDENTIFICATIVOS'>
<tr><th>NIF</th><td>B00000000</td><th>Nombre</th><td>EMPRESA DE PRUEBA SL</td></tr>
</table>
<table class=' celdasConBorde' id='TablaTrc' title='INGRESOS IMPUTADOS M347'>
<caption>&nbsp;</caption><thead>
<tr><th>C&oacute;digo</th><th>NIF</th><th>Nombre</th><th>Clave</th><th>Importe</th></tr><tr></tr>
</thead><tbody>
<tr><td>TRC0001</td><td>B11111111</td><td><span class='notraducir'>CLIENTE UNO SL      </span></td><td>Adquisiciones de bienes y servicios superiores a 3.005,06 euros.</td><td>12.100,00</td></tr>
<tr class='filaTotal'><td> </td><th colspan='3'>TOTAL</th><th>12.100,00</th></tr>
</tbody></table>
<table class='sinTitulo'><tr><td>other</td></tr></table>`
