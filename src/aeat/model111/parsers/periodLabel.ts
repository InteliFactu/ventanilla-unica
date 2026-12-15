export const periodLabel = (period: string): string => {
  const quarter = ['Primer', 'Segundo', 'Tercer', 'Cuarto'][
    Number(period[0]) - 1
  ]
  return period.endsWith('T')
    ? `${quarter ?? ''} Trimestre`
    : new Intl.DateTimeFormat('es-ES', {
        month: 'long',
        timeZone: 'UTC',
      }).format(Date.UTC(2025, Number(period) - 1, 1))
}
