/* eslint-disable security/detect-non-literal-fs-filename -- every path is one this test built under its own temp dir */
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { HttpClient } from '../../../http/types/HttpClient'
import { accountPaymentAnswer } from '../../accountPayment/fixtures/accountPaymentAnswer'
import { zkTestButton } from '../fixtures/zkTestButton'
import type { DraftSession } from '../types/DraftSession'
import { sendAndKeepAnswers } from './sendAndKeepAnswers'

const header = { modelo: '303', ejercicio: '2025', periodo: '1T' }
const dialog = `['zul.wgt.Checkbox','chk',{id:'chAceptar'},{},[]] ${zkTestButton('env', "id:'btnAceptarEnvio'")}`
const echo = String.raw`zAu.send(new zk.Event(zk.Desktop._dt,'onPresenvali',[{"r":"1"}]))`
const label = (value: string): string =>
  `['zul.wgt.Label','j',{value:'${value}'},{},[]]`
const filed = label('Justificante 3030000000000')

type Answer = string | Error | { readonly status: number }

/** A session whose tick answers nothing and whose send, and echo, answer `answers`. */
const sessionWith = (...answers: readonly Answer[]) => {
  const request = vi.fn<HttpClient['request']>()
  request.mockResolvedValueOnce(accountPaymentAnswer(''))
  for (const answer of answers) {
    if (answer instanceof Error) request.mockRejectedValueOnce(answer)
    else
      request.mockResolvedValueOnce(
        typeof answer === 'string'
          ? accountPaymentAnswer(answer)
          : accountPaymentAnswer(filed, answer.status),
      )
  }
  const session: DraftSession = {
    client: { request, cookie: () => undefined },
    baseUrl: 'https://example.test',
    desktopId: 'z_d1',
    pageUrl: 'https://example.test/index.zul',
    zkauUrl: 'https://example.test/zkau',
    sid: 0,
  }
  return { request, session }
}

describe('sendAndKeepAnswers', () => {
  let out = ''
  beforeEach(async () => {
    out = await mkdtemp(join(tmpdir(), 'sent-'))
  })
  afterEach(async () => {
    await rm(out, { recursive: true })
  })

  it.each<[string, readonly Answer[], string]>([
    ['an HTTP 500', [{ status: 500 }], 'HTTP 500'],
    ['a timeout', [new Error('timeout')], 'timeout'],
    ['an empty answer', [''], 'no justificante'],
    ['an error label', [label('Error en el envío')], 'Error en el envío'],
    [
      'the refusal of a duplicate',
      [label('Ya existe una declaración con justificante 3030000000000')],
      'Ya existe',
    ],
    ['an echo that fails', [echo, { status: 503 }], 'HTTP 503'],
    ['an echo without a receipt', [echo, ''], 'no justificante'],
  ])(
    'reports the filing as unknown after %s, and sends once',
    async (_, answers, cause) => {
      const { request, session } = sessionWith(...answers)
      const failure = sendAndKeepAnswers(session, dialog, header)
      await expect(failure).rejects.toThrow(/may or may not be filed.*before/)
      await expect(failure).rejects.toThrow(cause)
      expect(request).toHaveBeenCalledTimes(1 + answers.length)
    },
  )

  it.each([
    ['a justificante label', filed],
    [
      'a justificante in the next label',
      label('Número de justificante:') + label('3030000000000'),
    ],
    ['a CSV', String.raw`'\/wlpl\/x?CSV=TEST123456789012'`],
    ['a receipt PDF', "'/wlpl/OV18-M303/zkau/view/d/u/r.pdf'"],
    ['the success sentence', label('Su presentación realizada con éxito')],
  ])('accepts %s as proof of the filing', async (_, answer) => {
    const { session } = sessionWith(answer)
    const receipt = await sendAndKeepAnswers(session, dialog, header, out)
    expect(await readFile(receipt.answersPath ?? '', 'utf8')).toBe(answer)
  })

  it('keeps answers that prove nothing and names the file', async () => {
    const { session } = sessionWith(echo, new Error('timeout'))
    await expect(
      sendAndKeepAnswers(session, dialog, header, out),
    ).rejects.toThrow('aeat-303-20251T-presentacion.txt')
    expect(await readdir(out)).toEqual(['aeat-303-20251T-presentacion.txt'])
  })

  it('keeps the answers of an earlier filing of the same period', async () => {
    for (const answer of [filed, `${filed} second`]) {
      const { session } = sessionWith(answer)
      await sendAndKeepAnswers(session, dialog, header, out)
    }
    expect(await readdir(out)).toEqual([
      'aeat-303-20251T-presentacion-2.txt',
      'aeat-303-20251T-presentacion.txt',
    ])
  })

  it('files nothing when --out cannot be used', async () => {
    const { request, session } = sessionWith(filed)
    const file = join(out, 'file')
    await writeFile(file, '')
    await expect(
      sendAndKeepAnswers(session, dialog, header, file),
    ).rejects.toThrow('EEXIST')
    expect(request).not.toHaveBeenCalled()
  })

  it('still returns the receipt when the answers cannot be saved', async () => {
    const { request, session } = sessionWith()
    request.mockImplementationOnce(async () => {
      await rm(out, { recursive: true })
      await writeFile(out, '')
      return accountPaymentAnswer(filed)
    })
    const receipt = await sendAndKeepAnswers(session, dialog, header, out)
    expect(receipt.labels).toEqual(['Justificante 3030000000000'])
    expect(receipt.saveError).toContain('do not repeat it')
  })
})
