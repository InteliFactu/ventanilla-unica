import { describe, expect, it } from 'vitest'

import { extractStaDatasets } from './extractStaDatasets'

describe('extractStaDatasets', () => {
  it('reads every ds_ array, brackets inside strings included', () => {
    const text = `<script>var ds_A = [{"x":"a]b"}];</script>
<zones><![CDATA[var ds_B_C = [{"y":1},{"y":2}];]]></zones>`
    expect(extractStaDatasets(text)).toEqual({
      A: [{ x: 'a]b' }],
      B_C: [{ y: 1 }, { y: 2 }],
    })
  })

  it('skips non-object rows and variables that are not arrays', () => {
    expect(
      extractStaDatasets('var ds_A = [1, {"k":2}, null]; var ds_B = null;'),
    ).toEqual({
      A: [{ k: 2 }],
    })
  })

  it('refuses an array cut short', () => {
    expect(() => extractStaDatasets('var ds_B = [{"k":1}')).toThrow(
      'STA: the list B arrived incomplete',
    )
  })

  it('answers nothing for a page without datasets', () => {
    expect(
      extractStaDatasets('<div class="no-records">No tiene</div>'),
    ).toEqual({})
  })
})
