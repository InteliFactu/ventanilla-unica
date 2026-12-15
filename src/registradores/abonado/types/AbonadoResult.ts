import type { WriteResult } from '../../../write/types/WriteResult'
import type { AbonadoReceipt } from './AbonadoReceipt'
import type { WalletTerms } from './WalletTerms'

/** The answer of `registradores alta-abonado`: the write result plus the terms and the wallet conditions found. */
export type AbonadoResult = WriteResult<AbonadoReceipt> & {
  readonly holder: { readonly nif: string; readonly name: string }
  readonly company: { readonly nif: string; readonly name: string }
  readonly fields: Readonly<Record<string, string>>
  readonly terms: {
    readonly url: string
    readonly files: readonly string[]
    readonly wallet: WalletTerms
  }
  readonly walletMinimumNotice?: string | undefined
}
