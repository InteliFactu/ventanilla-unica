import type { FakeWithdrawalOptions } from './FakeWithdrawalOptions'
import { withdrawalDetailHtml } from './withdrawalDetailHtml'

/** The expediente detail the fake sede shows, before or after the baja is posted. */
export const withdrawalDetailFor = (
  options: FakeWithdrawalOptions,
  isPosted: boolean,
): string =>
  (isPosted ? options.detailAfter : undefined) ??
  options.detailHtml ??
  withdrawalDetailHtml()
