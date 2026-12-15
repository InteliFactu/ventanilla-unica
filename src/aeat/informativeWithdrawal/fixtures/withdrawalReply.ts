import type { HttpResponse } from '../../../http/types/HttpResponse'

/** A 200 answer carrying `text`. */
export const withdrawalReply = (text: string): HttpResponse => ({
  status: 200,
  url: '',
  headers: {},
  body: Buffer.from(text),
  text,
})
