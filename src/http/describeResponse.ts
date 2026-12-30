import type { HttpResponse } from './types/HttpResponse'

/** Status, host, path and page title of a response, for an error message; the query and any ;jsessionid are left out because they can carry tokens. */
export const describeResponse = (response: HttpResponse): string => {
  const { host, pathname } = new URL(response.url)
  const path = pathname.split(';')[0] ?? pathname
  const title = /<title[^>]*>([^<]*)<\/title>/i.exec(response.text)?.[1]?.trim()
  return `HTTP ${String(response.status)} from ${host}${path}, page title "${title ?? ''}"`
}
