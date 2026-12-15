/** An expediente detail page; with `withLink` false the baja service is not offered. */
export const withdrawalDetailHtml = (withLink = true): string => `
<li><strong class='azul'>ESTADO:</strong>&nbsp;<span class='notraducir'>DECLARACION CORRECTA</span></li>
${
  withLink
    ? `<li><span class='notraducir'>- <a href='javascript:enlaceConPost("https://www1.agenciatributaria.gob.es/wlpl/DDII-INTE/BajaDeclaracionO?CODEXPED=2026349000000000000001&CANAL=SINCANAL&SUBCANAL= &TIMESTAMP= &nif=B00000000&niv=1");'>Baja de declaración por Sustitución</a></span></li>`
    : ''
}
<li><a href='https://www1.agenciatributaria.gob.es/wlpl/DDII-INTE/SvQueryConsultaDetallesBajaO?exp=1'>Baja de detalle</a></li>
<li><a href='https://www2.agenciatributaria.gob.es/wlpl/KATA-APLI/cotejo/CotejoSv?CSV=AAAA111122223333'>Justificante</a></li>`
