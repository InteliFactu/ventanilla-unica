import { vi } from 'vitest'

import type { HttpClient } from '../../../http/types/HttpClient'
import type { FakeWithdrawal } from './FakeWithdrawal'
import type { FakeWithdrawalOptions } from './FakeWithdrawalOptions'
import { withdrawalDetailHtml } from './withdrawalDetailHtml'
import { withdrawalListHtml } from './withdrawalListHtml'
import { withdrawalPageHtml } from './withdrawalPageHtml'
import { withdrawalReply } from './withdrawalReply'

/** A sede that answers the list, the detail and the baja page; the baja URL answers `answer` to a body-carrying POST. */
export const fakeWithdrawalClient = (
  options: FakeWithdrawalOptions = {},
): FakeWithdrawal => {
  const request = vi.fn<HttpClient['request']>(async (url, init) => {
    if (url.endsWith('/BUGC-JDIT/MdcAcceso'))
      return Promise.resolve(withdrawalReply(''))
    if (url.endsWith('/SCGI-DTRA/EntradaInternetServlet'))
      return Promise.resolve(
        withdrawalReply(withdrawalListHtml(options.estados)),
      )
    if (url.includes('/SCGI-DTRA/DetalleExpedienteOServlet'))
      return Promise.resolve(
        withdrawalReply(options.detailHtml ?? withdrawalDetailHtml()),
      )
    if (url.includes('/DDII-INTE/BajaDeclaracionO'))
      return Promise.resolve(
        withdrawalReply(
          init?.body === undefined
            ? (options.pageHtml ?? withdrawalPageHtml())
            : (options.answer ?? 'Baja registrada CSV=BBBB111122223333'),
        ),
      )
    throw new Error(`unexpected request: ${url}`)
  })
  return { client: { request, cookie: () => undefined }, request }
}
