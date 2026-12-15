/** The SCGI-DTRA list with one filing per given estado (justificantes 3490000100001, 3490000200001...; expedientes 2026349 + 14 zeros + n). */
export const withdrawalListHtml = (
  estados: readonly string[] = ['DECLARACION CORRECTA'],
): string =>
  `<table id='idtablaExped'>${estados
    .map(
      (estado, index) =>
        `<tr><td>3490000${String(index + 1)}00001</td><td>2026349${'0'.repeat(14)}${String(index + 1)}</td><td>${String(index + 1)}T</td><td>15/12/2026</td><td></td><td></td><td></td><td>${estado}</td><td>1</td></tr>`,
    )
    .join('')}</table>`
