import { withdrawalRecord } from './withdrawalRecord'

/** The BajaDeclaracionO page with invented data and the structure the sede emits (two `datos_envio` forms). */
export const withdrawalPageHtml = (
  record = withdrawalRecord(),
  estado = 'DECLARACION CORRECTA (15.12.2026)',
): string => `<script>
  var _fbNif="B00000000";
  var _fbNombre="EMPRESA DE PRUEBA SL";
</script>
<li><strong class='azul'>EXPEDIENTE:</strong>&nbsp;<span class='notraducir'>2026349000000000000001</span></li>
<li><strong class='azul'>Estado:</strong>&nbsp;<span class='notraducir'>${estado}</span></li>
<div id='idDivAlertas' class='AEAT_bloque_errores bloque oculto ' ></div>
<ul class='oculto'>
<form id='datos_envio' method='POST'>
<li class='oculto'><input type='hidden' id='ACCION' name='ACCION' value='FIRMAR' /></li>
<li class='oculto'><input type='hidden' id='det_mod' name='det_mod' value='${record}' /></li>
<li class='oculto'><input type='hidden' id='periodo' name='periodo' value='1T' /></li>
</form>
</ul>
<ul class='oculto'>
<form id='datos_envio' method='POST'>
<li class='oculto'><input type='hidden' id='ACCION' name='ACCION' value='FIRMAR' /></li>
<li class='oculto'><input type='hidden' id='det_ini' name='det_ini' value='${record}' /></li>
<li class='oculto'><input type='hidden' id='CODEXPED' name='CODEXPED' value='2026349000000000000001' /></li>
<li class='oculto'><input type='hidden' id='SUBCANAL' name='SUBCANAL' value=' ' /></li>
<li class='oculto'><input type='hidden' id='TS' name='TS' value='20260101000000000000' /></li>
</ul>
<input type='hidden' id ='FIRNIF' name='FIRNIF' value='' />
<input type='hidden' id ='FIRNOMBRE' name='FIRNOMBRE' value='' />
<input type='hidden' id ='FIR' name='FIR' value='' />
<input class='AEAT_boton' type='button' value='Firmar Enviar' />
</form>`
