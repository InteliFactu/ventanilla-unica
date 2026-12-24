import type { DeadlineGroup } from '../../types/DeadlineGroup'

/** The fourth quarter of 2026, filed in January 2027, as listed in the AEAT 2027 calendar. */
export const fourthQuarter2027: readonly DeadlineGroup[] = [
  {
    modelos: ['303', '130'],
    descripcion:
      'Quarterly VAT return (303) and personal income tax instalment in direct assessment (130)',
    regla:
      '1 January to 1 February for the fourth quarter of the previous year: 30 January 2027 is a Saturday.',
    periodos: [
      {
        periodo: '4T',
        ejercicioDevengo: 2026,
        presentacion: { desde: '2027-01-01', hasta: '2027-02-01' },
        domiciliacion: { hasta: '2027-01-27' },
      },
    ],
  },
  {
    modelos: ['111', '115'],
    descripcion:
      'Quarterly withholding returns on work and professional income (111) and on property rent (115)',
    regla: '1-20 January for the fourth quarter of the previous year.',
    periodos: [
      {
        periodo: '4T',
        ejercicioDevengo: 2026,
        presentacion: { desde: '2027-01-01', hasta: '2027-01-20' },
        domiciliacion: { hasta: '2027-01-15' },
      },
    ],
  },
]
