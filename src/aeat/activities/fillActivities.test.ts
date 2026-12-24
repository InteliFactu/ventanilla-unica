import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import { postM036Event } from '../taxAddress/fetchers/postM036Event'
import type { M036Session } from '../taxAddress/types/M036Session'
import { fillActivities } from './fillActivities'
import type { ActivitiesRequest } from './types/ActivitiesRequest'

vi.mock('../taxAddress/fetchers/postM036Event', () => ({
  postM036Event: vi.fn(),
}))

const form = [
  "['c','u127',{id:'T1_MOD_ACTIVIDADES_127'}]",
  "['t','uL',{id:'T1_LUGAR'}]['t','uC',{id:'T1_FIRMA_EN_CALIDAD'}]['t','uF',{id:'T1_FIRMADO'}]",
  "['g','tA',{id:'tablaActividades'}]['b','uNew',{id:'_id_nuevo'}]",
].join('')
const activityPopup = [
  "['t','p400',{id:'ACTI_DESCRIPCION_400'}]",
  "['l','pL',{value:'La actividad se desarrolla fuera de un local'}]['b','pNew',{id:'_id_nuevo'}]",
  "['b','pSave',{id:'botonGuardarActividad'}]",
].join('')
const premisesPopup = [
  "['c','q405',{id:'FUERA_LOCAL_ALTA_405'}]",
  "['d','q406',{format:'dd/MM/yyyy',id:'FUERA_LOCAL_FECHA_406_409'}]",
  "['t','qP',{id:'FUERA_LOCAL_CODIGO_PROVINCIA'}]['t','qM',{id:'FUERA_LOCAL_CODIGO_MUNICIPIO'}]",
  "['b','qSave',{id:'botonGuardarFueraLocal'}]",
].join('')

const request: ActivitiesRequest = {
  nif: '00000000T',
  actividades: [
    {
      tipo: 'A05',
      seccion: '2',
      epigrafe: '763',
      descripcion: 'Programadores',
    },
  ],
  fecha: '02/11/2026',
  provincia: 'CACERES',
  municipio: 'CÁCERES',
  lugar: 'Madrid',
  firmado: 'GARCIA ANA',
  calidad: 'Interesado',
  validate: true,
  confirm: false,
}

const answerWith = (answers: Readonly<Record<string, string>>): void => {
  vi.mocked(postM036Event).mockImplementation(
    async (_client, _desktop, event) =>
      Promise.resolve(answers[event.uuid ?? ''] ?? '{"rs":[]}'),
  )
}
const popups = { uNew: activityPopup, pNew: premisesPopup }
const openSession = (): M036Session => {
  const client: HttpClient = { request: vi.fn(), cookie: () => undefined }
  return { client, desktopId: 'D', html: form, blobs: [form] }
}

describe('fillActivities', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sends casilla 127, the activity with its municipality, and the signature', async () => {
    answerWith(popups)

    await fillActivities(openSession(), request)

    const events = vi
      .mocked(postM036Event)
      .mock.calls.map(([, , { cmd, uuid, data }]) => ({ cmd, uuid, data }))
    expect(events.map(({ cmd, uuid }) => `${cmd} ${uuid ?? ''}`)).toEqual([
      'onCheck u127',
      'onClick uNew',
      'onValorDevuelto p400',
      'onClick pNew',
      'onCheck q405',
      'onChange q406',
      'onChange qP',
      'onChange qM',
      'onClick qSave',
      'onClick pSave',
      'onChange uL',
      'onChange uC',
      'onChange uF',
    ])
    expect(events[2]?.data).toEqual({
      '': '{"actividad":"A05","seccion":"2","epigrafe":"763","descripcion":"Programadores"}',
    })
    expect(events[5]?.data).toMatchObject({ value: '2026.11.2.12.0.0.0' })
    expect(events[7]?.data).toMatchObject({ value: 'CÁCERES' })
  })

  it('adds every activity through its own popup', async () => {
    answerWith(popups)
    const [activity] = request.actividades

    await fillActivities(openSession(), {
      ...request,
      actividades: activity ? [activity, activity] : [],
    })

    const clicked = vi
      .mocked(postM036Event)
      .mock.calls.map(([, , event]) => event.uuid)
    expect(clicked.filter((uuid) => uuid === 'pSave')).toHaveLength(2)
  })

  it.each([
    ['qSave', 'errorFueraLocal', /refused the municipality row.*Dato malo/],
    ['pSave', 'errorActividades', /refused activity 763.*Dato malo/],
  ])('stops on the error of %s', async (button, errorId, message) => {
    answerWith({
      ...popups,
      [button]: `['x','e',{id:'${errorId}'}]['x','m',{value:'Dato malo'}]`,
    })

    await expect(fillActivities(openSession(), request)).rejects.toThrow(
      message,
    )
    expect(vi.mocked(postM036Event).mock.lastCall?.[2].uuid).toBe(button)
  })
})
