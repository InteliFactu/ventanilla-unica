import { normalizeNif } from '../../tools/nif/mappers/normalizeNif'

/**
 * Refuse, before any request, a `--nif` that is not the certificate's own
 * holder: the portal would answer with the holder's data labelled as that NIF.
 */
export const assertHolderNif = (
  requested: string,
  holder: string | undefined,
): void => {
  if (!holder)
    throw new Error(
      `the certificate names no NIF, so --nif ${requested} cannot be checked against its holder; nothing was requested`,
    )
  if (normalizeNif(requested) !== normalizeNif(holder))
    throw new Error(
      `the portal answers only for the certificate's holder (${holder}), not for --nif ${requested}; nothing was requested`,
    )
}
