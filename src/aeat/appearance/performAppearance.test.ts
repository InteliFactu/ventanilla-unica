import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import type { HttpRequestOptions } from '../../http/types/HttpRequestOptions'
import { performAppearance } from './performAppearance'

const portal = (
  csv: string,
  acto = '%PDF acto',
  firma?: string,
): ReturnType<typeof vi.fn<HttpClient['request']>> =>
  vi.fn<HttpClient['request']>(
    async (url: string, options?: HttpRequestOptions) => {
      const answer = async (text: string, body = Buffer.from(text)) =>
        Promise.resolve({
          status: 200,
          url,
          headers: {},
          body,
          text,
        })
      if (url.includes('CotejoDocIdSv'))
        return answer('', Buffer.from('%PDF acuse'))
      if (options?.form?.['accion'] === 'vernotif')
        return answer('', Buffer.from(acto))
      if (String(options?.body).startsWith('accion=firma&'))
        return answer(
          firma ??
            `<p>Concepto: LIQ A01</p><p>Fecha notificación: 26-09-2026</p>${csv ? `<a href='CotejoDocIdSv?CSV=${csv}'>x</a>` : ''}`,
        )
      return answer("<script>_fbNif='00000000T';_fbNombre='ANA';</script>")
    },
  )

describe('performAppearance', () => {
  it('signs, then saves the act and the acuse', async () => {
    const request = portal('ABCDEFGH12345678')
    const outDir = await mkdtemp(join(tmpdir(), 'ventanilla-unica-perform-'))
    const receipt = await performAppearance(
      { request, cookie: () => undefined },
      '00000000t',
      '123456',
      outDir,
    )
    expect(receipt).toEqual({
      ncc: '123456',
      concepto: 'LIQ A01',
      fechaNotificacion: '2026-09-26',
      csv: 'ABCDEFGH12345678',
      actoPath: join(outDir, 'aeat-notificacion-123456-acto.pdf'),
      acusePath: join(outDir, 'aeat-notificacion-123456-acuse.pdf'),
    })
    expect(
      request.mock.calls.map(
        ([, options]) =>
          options?.form?.['accion'] ?? options?.body?.toString().split('&')[0],
      ),
    ).toEqual([undefined, 'accion=firma', 'vernotif', undefined])
  })

  it('skips downloads without outDir and the acuse without a CSV', async () => {
    const withoutOut = await performAppearance(
      { request: portal('ABCDEFGH12345678'), cookie: () => undefined },
      '00000000T',
      '1',
    )
    expect(withoutOut.actoPath).toBeUndefined()
    const outDir = await mkdtemp(join(tmpdir(), 'ventanilla-unica-perform-'))
    const withoutCsv = await performAppearance(
      { request: portal(''), cookie: () => undefined },
      '00000000T',
      '1',
      outDir,
    )
    expect(withoutCsv.actoPath).toBeDefined()
    expect(withoutCsv.acusePath).toBeUndefined()
  })

  it('keeps the date and the CSV when a download fails after the act', async () => {
    const outDir = await mkdtemp(join(tmpdir(), 'ventanilla-unica-perform-'))
    const receipt = await performAppearance(
      {
        request: portal('ABCDEFGH12345678', '<html>error</html>'),
        cookie: () => undefined,
      },
      '00000000T',
      '1',
      outDir,
    )
    expect(receipt).toMatchObject({
      fechaNotificacion: '2026-09-26',
      csv: 'ABCDEFGH12345678',
      acusePath: join(outDir, 'aeat-notificacion-1-acuse.pdf'),
    })
    expect(receipt.actoPath).toBeUndefined()
    expect(receipt.saveError).toContain('the act is done')
  })

  it('does not report the act on a page that confirms nothing', async () => {
    await expect(
      performAppearance(
        {
          request: portal('', '%PDF', '<p>Se ha producido un error</p>'),
          cookie: () => undefined,
        },
        '00000000T',
        '1',
      ),
    ).rejects.toThrow('may or may not be notified')
  })

  it('refuses before the act when the screen is for another NIF', async () => {
    const request = portal('X')
    await expect(
      performAppearance({ request, cookie: () => undefined }, 'B00000000', '1'),
    ).rejects.toThrow('nothing was done')
    expect(request).toHaveBeenCalledTimes(1)
  })
})
