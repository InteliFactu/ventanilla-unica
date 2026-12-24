import { describe, expect, it, vi } from 'vitest'

import { htmlResponse } from '../http/fixtures/htmlResponse'
import { buildTestIdentity } from '../signing/fixtures/buildTestIdentity'
import { readIriaSurveys } from './readIriaSurveys'
import { iriaUrls } from './session/iriaUrls'
import { loginToIria } from './session/loginToIria'

vi.mock('./session/loginToIria')

const identity = buildTestIdentity()
const landOn = (url: string, text: string, status = 200): void => {
  vi.mocked(loginToIria).mockResolvedValue({
    ...htmlResponse(url, text),
    status,
  })
}

describe('readIriaSurveys', () => {
  it('says a single survey was opened on its questionnaires page', async () => {
    landOn(iriaUrls.questionnaires, '<h1>Cuestionarios</h1>')
    const result = await readIriaSurveys(identity)
    expect(result.encuestas).toEqual([])
    expect(result.notes).toHaveLength(1)
  })

  it('refuses a page that is neither the list nor a survey', async () => {
    landOn(iriaUrls.home, '<h1>Acceso</h1>')
    await expect(readIriaSurveys(identity)).rejects.toThrow(
      'neither the survey list nor a survey',
    )
  })

  it('refuses an error answer to the login', async () => {
    landOn(iriaUrls.questionnaires, '<h1>Error</h1>', 500)
    await expect(readIriaSurveys(identity)).rejects.toThrow('(500)')
  })
})
