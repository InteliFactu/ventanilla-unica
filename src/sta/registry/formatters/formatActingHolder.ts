import type { RegistryPerson } from '../types/RegistryPerson'
import { formatPersonName } from './formatPersonName'
import { formatPersonNif } from './formatPersonNif'

/** Who a plan files as: the holder in their own name, or for the entity represented. */
export const formatActingHolder = (
  holder: RegistryPerson,
  represented: RegistryPerson | undefined,
): string =>
  represented === undefined
    ? `${formatPersonName(holder)}, in their own name`
    : `${formatPersonName(holder)}, representing ${formatPersonName(represented)} (${formatPersonNif(represented)})`
