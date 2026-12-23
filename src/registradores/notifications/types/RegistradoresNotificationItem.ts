import type { RegistradoresLink } from './RegistradoresLink'

/** One entry of the sede's `notificaciones` listing, as the API answers it. */
export type RegistradoresNotificationItem = {
  readonly id: string
  readonly tramite?: string | undefined
  readonly tipo: string
  readonly estado: string
  readonly registro?: { readonly nombre?: string | undefined } | undefined
  readonly disposicion?: string | undefined
  readonly caducidad?: string | undefined
  readonly descripcion?:
    | {
        readonly titulo?: string | undefined
        readonly contenido?: string | undefined
      }
    | undefined
  readonly referencia?: string | undefined
  readonly links?: readonly RegistradoresLink[] | undefined
}
