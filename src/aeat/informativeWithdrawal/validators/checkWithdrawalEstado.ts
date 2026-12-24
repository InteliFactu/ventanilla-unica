import { isWithdrawnEstado } from './isWithdrawnEstado'

/** Refuse a declaration that is already withdrawn (any state that says so). */
export const checkWithdrawalEstado = (
  estado: string,
  justificante: string,
): void => {
  if (isWithdrawnEstado(estado))
    throw new Error(
      `AEAT: the declaration ${justificante} is already withdrawn (${estado}); nothing is done`,
    )
}
