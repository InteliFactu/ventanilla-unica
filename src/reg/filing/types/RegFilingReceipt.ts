import type { AfterAct } from '../../../write/types/AfterAct'
import type { RegistryReport } from '../../registries/types/RegistryReport'

/** A signed entry: its uuid and, when they could be read back, its data, documents and saved files. */
export type RegFilingReceipt = AfterAct<RegistryReport> & {
  readonly uuid: string
}
