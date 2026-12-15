import type { WriteResult } from '../../../write/types/WriteResult'
import type { WalletReceipt } from './WalletReceipt'

/** The answer of `registradores cargar-cartera`. */
export type WalletResult = WriteResult<WalletReceipt> & {
  readonly holder: { readonly nif: string }
  readonly wallet: {
    readonly active: boolean
    readonly minimumEur?: number | undefined
    readonly sedeAnswer: string
  }
}
