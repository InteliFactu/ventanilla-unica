import type { TaxAddressKind } from './types/TaxAddressKind'
import type { TaxAddressWidgets } from './types/TaxAddressWidgets'

/** The legal-entity (page 2B) widgets of each address the 036 can change. */
export const taxAddressWidgets: Readonly<
  Record<TaxAddressKind, TaxAddressWidgets>
> = {
  fiscal: {
    casilla: '122',
    box: 'T1_MOD_DOMI_FISCAL_122',
    streetType: 'IDEN_PJ_DOMI_FIS_TIPO_VIA_B11',
    numberType: 'IDEN_PJ_DOMI_FIS_TIPO_NUM_B13',
    number: 'IDEN_PJ_DOMI_FIS_NUM_CASA_B14',
    complemento: 'IDEN_PJ_DOMI_FIS_COMPLEMENTO_B21',
    catastral: {
      situation: 'IDEN_PJ_INDI_REF_CATASTRAL_DOMI_FIS_B39',
      reference: 'IDEN_PJ_DOMI_FIS_REF_CATASTRAL_B30',
    },
  },
  social: {
    casilla: '123',
    box: 'T1_MOD_DOMI_SOCIAL_GESTION_123',
    streetType: 'IDEN_PJ_DOMI_SOC_TIPO_VIA_B71',
    numberType: 'IDEN_PJ_DOMI_SOC_TIPO_NUM_B73',
    number: 'IDEN_PJ_DOMI_SOC_NUM_CASA_B74',
    complemento: 'IDEN_PJ_DOMI_SOC_COMPLEMENTO_B81',
  },
}
