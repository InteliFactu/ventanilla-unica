import type { HtmlForm } from '../../../../html/types/HtmlForm'

/** A received power's detail page: its address and the form that carries the power's keys. */
export type ReceivedPowerDetail = {
  readonly url: string
  readonly form: HtmlForm
}
