import { describe, expect, it } from 'vitest'

import { parseVehicleDetail } from './parseVehicleDetail'

const field = (label: string, value: string): string =>
  `<div class="row"><span></span><h4 class="col subtitle">${label}</h4>
				</div>
				<p class="text-center my-2">  
					${value}</p>`

describe('parseVehicleDetail', () => {
  it('reads every labelled field and the warning lines', () => {
    const html = `
<div class="alert alert-warning my-3 " role="alert"><i></i>  <strong> Avisos</strong><span class="badge">1</span><ol><li>La ITV de tu vehículo con matrícula 0000AAA está a punto de caducar.</li></ol></div>
<div class='alert alert-danger my-3 ' role="alert"><i></i>  <strong> Alertas</strong><span class="badge">1</span><div class='mt-1'>El seguro de tu vehículo con matrícula 0000AAA ha caducado.</div></div>
<div class="subtitle-container">
${field('Bastidor', 'VF0000000000000')}
${field('Km última ITV', '123456')}
${field('Aseguradora', 'MUTUA &amp; CIA')}`
    expect(parseVehicleDetail(html)).toEqual({
      campos: {
        Bastidor: 'VF0000000000000',
        'Km última ITV': '123456',
        Aseguradora: 'MUTUA & CIA',
      },
      avisos: [
        'La ITV de tu vehículo con matrícula 0000AAA está a punto de caducar.',
        'El seguro de tu vehículo con matrícula 0000AAA ha caducado.',
      ],
    })
  })

  it('returns empty fields on an unrelated page', () => {
    expect(parseVehicleDetail('<html></html>')).toEqual({
      campos: {},
      avisos: [],
    })
  })
})
