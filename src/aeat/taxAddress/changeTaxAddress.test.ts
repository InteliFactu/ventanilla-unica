import { describe, expect, it } from 'vitest'

import { changeTaxAddress } from './changeTaxAddress'
import { m036Portal } from './fixtures/m036Portal'
import { taxAddressRequest } from './fixtures/taxAddressRequest'

const events = (portal: ReturnType<typeof m036Portal>): readonly string[] =>
  portal.mock.calls
    .filter(([url]) => url.endsWith('/zkau'))
    .map(
      ([, options]) =>
        `${options?.form?.['cmd_0'] ?? ''}:${options?.form?.['uuid_0'] ?? ''}`,
    )

const signClick = 'onClick:bFirm'

describe('changeTaxAddress', () => {
  it('sends nothing in plan mode', async () => {
    const portal = m036Portal()
    const result = await changeTaxAddress(
      { request: portal, cookie: () => undefined },
      taxAddressRequest,
    )
    expect(result.executed).toBe(false)
    expect(result.notes).toEqual([])
    expect(portal).not.toHaveBeenCalled()
  })

  it('sends nothing when the options are invalid, even confirmed', async () => {
    const portal = m036Portal()
    const result = await changeTaxAddress(
      { request: portal, cookie: () => undefined },
      { ...taxAddressRequest, codigoPostal: 'x', confirm: true },
    )
    expect(result.executed).toBe(false)
    expect(result.notes).toHaveLength(1)
    expect(portal).not.toHaveBeenCalled()
  })

  it('fills, validates and files when confirmed', async () => {
    const portal = m036Portal()
    const result = await changeTaxAddress(
      { request: portal, cookie: () => undefined },
      { ...taxAddressRequest, confirm: true },
    )
    expect(result.executed).toBe(true)
    expect(result.receipt).toEqual({
      labels: [
        'Presentación realizada',
        'Su presentación ha sido realizada con éxito',
      ],
      urls: ['/wlpl/BU36-M036/justificante?id=1'],
    })
    const echo = portal.mock.calls.at(-1)?.[1]?.form
    expect(echo?.['data_0']).toBe('{"":[{"kls":"k1","codErr":"0"}]}')
    expect(events(portal)).toEqual([
      'onCheck:c122',
      'onChange:lug',
      'onChange:cal',
      'onChange:fir',
      'onClick:bBus',
      'onChange:cp',
      'onClick:bcp',
      'onChange:nvf',
      'onSelect:lvb',
      'onClick:bsel',
      'onChange:tn',
      'onChange:nc',
      'onChange:co',
      'onChange:ri',
      'onChange:rc',
      'onCheck:tr',
      'onClick:bVal',
      signClick,
      'onCheck:chA',
      'onClick:bAE',
      'onPresenvali:',
    ])
    expect(
      portal.mock.calls.find(([url]) => url.endsWith('/zkau'))?.[1]?.form?.[
        'dtid'
      ],
    ).toBe('z_ab-cd')
  })

  it('fills only the social block for --domicilio social', async () => {
    const portal = m036Portal()
    const result = await changeTaxAddress(
      { request: portal, cookie: () => undefined },
      {
        ...taxAddressRequest,
        domicilio: 'social',
        referenciaCatastral: '',
        confirm: true,
      },
    )
    expect(result.executed).toBe(true)
    expect(result.plan[1]).toContain('casilla 123')
    expect(events(portal).slice(0, 14)).toEqual([
      'onCheck:c123',
      'onChange:lug',
      'onChange:cal',
      'onChange:fir',
      'onClick:bSoc',
      'onChange:cp',
      'onClick:bcp',
      'onChange:nvf',
      'onSelect:lvb',
      'onClick:bsel',
      'onChange:stn',
      'onChange:snc',
      'onChange:sco',
      'onCheck:tr',
    ])
  })

  it('skips the complemento when none is given', async () => {
    const portal = m036Portal()
    await changeTaxAddress(
      { request: portal, cookie: () => undefined },
      { ...taxAddressRequest, complemento: undefined, confirm: true },
    )
    expect(events(portal)).not.toContain('onChange:co')
  })

  it('stops before filing on a validation error or a signature error', async () => {
    const invalid = m036Portal({ bVal: "value:'12345',value:'Mal'" })
    await expect(
      changeTaxAddress(
        { request: invalid, cookie: () => undefined },
        { ...taxAddressRequest, confirm: true },
      ),
    ).rejects.toThrow('did not validate (12345 Mal)')
    expect(events(invalid)).not.toContain(signClick)
    const refused = m036Portal({ bFirm: "value:'99999',value:'No'" })
    await expect(
      changeTaxAddress(
        { request: refused, cookie: () => undefined },
        { ...taxAddressRequest, confirm: true },
      ),
    ).rejects.toThrow('refused the signature')
  })

  it('throws instead of reporting a filing the AEAT did not confirm', async () => {
    const broken = m036Portal({
      '': "[{label:'Se ha producido un error inesperado.'},{label:'Aceptar'}]",
    })
    await expect(
      changeTaxAddress(
        { request: broken, cookie: () => undefined },
        { ...taxAddressRequest, confirm: true },
      ),
    ).rejects.toThrow(
      /may or may not be filed.*did not confirm \(Se ha producido un error inesperado\. \/ Aceptar\)/,
    )
  })

  it.each([
    ['', /no onPresenvali payload/],
    ["['onPresenvali',[{kls}]]", /JSON/],
  ])(
    'says the 036 may be filed when "Aceptar envío" answers %j',
    async (bAE, cause) => {
      const portal = m036Portal({ bAE })
      const filing = changeTaxAddress(
        { request: portal, cookie: () => undefined },
        { ...taxAddressRequest, confirm: true },
      )
      await expect(filing).rejects.toThrow(/may or may not be filed; check/)
      await expect(filing).rejects.toThrow(cause)
      expect(
        events(portal).filter((event) => event === 'onClick:bAE'),
      ).toHaveLength(1)
    },
  )

  it.each([
    [{ bVal: '' }, signClick],
    [{ bVal: '<html>Otra página</html>' }, signClick],
    [{ bFirm: '' }, 'onClick:bAE'],
  ])(
    'sends nothing further after an unrecognised answer %o',
    async (answers, next) => {
      const portal = m036Portal(answers)
      await expect(
        changeTaxAddress(
          { request: portal, cookie: () => undefined },
          { ...taxAddressRequest, confirm: true },
        ),
      ).rejects.toThrow(/nothing was filed/)
      expect(events(portal)).not.toContain(next)
    },
  )

  it('refuses an ambiguous street and a form for another NIF', async () => {
    const ambiguous = m036Portal({ nvf: "Listitem','l1' Listitem','l2'" })
    await expect(
      changeTaxAddress(
        { request: ambiguous, cookie: () => undefined },
        { ...taxAddressRequest, confirm: true },
      ),
    ).rejects.toThrow('matched 2 streets')
    await expect(
      changeTaxAddress(
        { request: m036Portal(), cookie: () => undefined },
        { ...taxAddressRequest, nif: 'B11111111', confirm: true },
      ),
    ).rejects.toThrow('did not open for --nif B11111111')
  })
})
