import type { WalletTerms } from './WalletTerms'

/** The terms as downloaded: their URL, the files kept under `--out`, the wallet clauses and the write failures. */
export type SavedTerms = {
  readonly url: string
  readonly files: readonly string[]
  readonly wallet: WalletTerms
  readonly failed: readonly string[]
}
