import { readVehicles } from '../../dgt/vehicles/readVehicles'
import type { Command } from '../types/Command'

export const dgtVehiculos: Command = {
  portal: 'dgt',
  action: 'vehiculos',
  description:
    'The vehicles the DGT has registered to the holder in Mi DGT ("Mis vehículos"): plate, first registration, make, model and fuel; --detalle si adds each detail page (frame number, ITV and the km at the last one, insurer, warnings)',
  options: ['detalle'],
  run: async (client, options): Promise<unknown> =>
    readVehicles(client, options['detalle'] === 'si'),
}
