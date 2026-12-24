import { describe, expect, it } from 'vitest'

import { parseStaFormHiddenFields } from './parseStaFormHiddenFields'

describe('parseStaFormHiddenFields', () => {
  it('reads and decodes the hidden inputs of webAppPageForm only', () => {
    expect(
      parseStaFormHiddenFields(
        `<form id="buscador"><input type="hidden" name="APP_CODE" value="OTRA"/></form>
<form id="webAppPageForm" method="post"><input type="hidden" id="eventObject" name="eventObject"/><input type="hidden" id="APP_CODE" name="APP_CODE" value="STA"/><input value="A&amp;B" name="HFC" type="hidden"><input type="text" name="visible" value="x"/></form>
<form><input type="hidden" name="APP_CODE" value="OTRA"/></form>`,
      ),
    ).toEqual({ eventObject: '', APP_CODE: 'STA', HFC: 'A&B' })
  })

  it('refuses a page without that form', () => {
    expect(() =>
      parseStaFormHiddenFields(
        '<input type="hidden" name="APP_CODE" value="STA"/>',
      ),
    ).toThrow(/no webAppPageForm; nothing was requested/)
  })
})
