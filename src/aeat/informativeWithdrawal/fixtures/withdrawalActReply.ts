import type { HttpResponse } from '../../../http/types/HttpResponse'
import type { FakeWithdrawalOptions } from './FakeWithdrawalOptions'
import { withdrawalReply } from './withdrawalReply'

/** What the fake sede answers to the signed baja. */
export const withdrawalActReply = (
  options: FakeWithdrawalOptions,
): HttpResponse => ({
  ...withdrawalReply(options.answer ?? 'Baja registrada CSV=BBBB111122223333'),
  status: options.answerStatus ?? 200,
})
