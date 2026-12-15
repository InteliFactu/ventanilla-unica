/** A trimmed copy of `site/alta/alta-abonado/noidt` (live 2026-12-15) with the holder's data replaced by synthetic ones. */
export const registradoresSignupPage =
  (): string => `<form class="form" action="/site/alta/confirmacion-nuevo-usuario/noidt" method="post" autocomplete="off">
<input type="hidden" name="_csrf" value="csrf-abonado"/>
<input type="hidden" id="legacyUserServices" name="legacyUserServices" value="" />
<label class="rb-label" for="radioServ1"><input class="invisible radiobutton" id="radioServ1" type="radio" name="radioServ" onclick="javascript:if($(this).is(':checked')) { $('#legacyUserServices').attr('value', 'PROPIEDAD') }" /><span class="rb-text">Solicitar información (notas simples,…)</span></label>
<label class="rb-label" for="radioServ2"><input class="invisible radiobutton" id="radioServ2" type="radio" name="radioServ" onclick="javascript:if($(this).is(':checked')) { $('#legacyUserServices').attr('value', 'TELEMATICA') }" /><span class="rb-text">Presentar telemáticamente un documento</span></label>
<p>Esta modalidad requiere de la precarga de un saldo suficiente, con un importe m&iacute;nimo de 150€ en el momento del alta.&#8203;</p>
<div class="g-recaptcha" data-sitekey="site-key-1"></div>
</form>`
