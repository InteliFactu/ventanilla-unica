import { describe, expect, it, vi } from 'vitest'

import { htmlResponse } from '../http/fixtures/htmlResponse'
import { scriptedClient } from '../http/fixtures/scriptedClient'
import type { HttpResponse } from '../http/types/HttpResponse'
import { buildTestIdentity } from '../signing/fixtures/buildTestIdentity'
import { assignIriaSurvey } from './assignIriaSurvey'
import { openIriaSession } from './session/openIriaSession'

vi.mock('./session/openIriaSession')

const message = (severity: string, text: string): string =>
  `<partial-response><changes><update id="formTotal:pErrors"><![CDATA[<span class="ui-messages-${severity}-summary">${text}</span>]]></update></changes></partial-response>`

const assign = async (
  answer: HttpResponse | Error,
): ReturnType<typeof assignIriaSurvey> => {
  const client = scriptedClient()
  if (answer instanceof Error) client.request.mockRejectedValue(answer)
  else client.request.mockResolvedValue(answer)
  vi.mocked(openIriaSession).mockResolvedValue({
    client,
    page: htmlResponse(
      'https://iria.example.test/',
      '<input name="javax.faces.ViewState" value="1:2"/>',
    ),
  })
  return assignIriaSurvey(
    buildTestIdentity(),
    { numeroOrden: '1000000001I', contrasena: 'x', avisoCorreo: false },
    true,
  )
}

describe('assignIriaSurvey', () => {
  it('reports the confirmation IRIA gives', async () => {
    const text = 'Se ha asignado correctamente la encuesta: X.'
    const result = await assign(htmlResponse('', message('info', text)))
    expect(result).toMatchObject({ confirmed: true, messages: [text] })
  })

  it('fails with the message of a refusal', async () => {
    await expect(
      assign(htmlResponse('', message('error', 'Contraseña incorrecta'))),
    ).rejects.toThrow('IRIA did not assign the survey: Contraseña incorrecta')
  })

  it.each([
    ['an HTTP 500', { ...htmlResponse('', message('info', 'x')), status: 500 }],
    ['a full page', htmlResponse('', '<html>Error</html>')],
    [
      'an expired view',
      htmlResponse('', '<partial-response><error/></partial-response>'),
    ],
  ])('says the outcome is unknown after %s', async (_, answer) => {
    await expect(assign(answer)).rejects.toThrow(
      'may or may not be assigned; check `ine encuestas`',
    )
  })

  it('says the outcome is unknown when the answer is lost', async () => {
    await expect(assign(new Error('timeout'))).rejects.toThrow(
      'may or may not be assigned',
    )
  })
})
