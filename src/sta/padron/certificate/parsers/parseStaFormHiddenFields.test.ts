import { describe, expect, it } from 'vitest'

import { parseStaFormHiddenFields } from './parseStaFormHiddenFields'

describe('parseStaFormHiddenFields', () => {
  it('reads the hidden inputs, empty ones included', () => {
    expect(
      parseStaFormHiddenFields(
        '<input type="hidden" id="eventObject" name="eventObject"/><input type="hidden" id="APP_CODE" name="APP_CODE" value="STA"/>',
      ),
    ).toEqual({ eventObject: '', APP_CODE: 'STA' })
  })
})
