import type { SignatureIdentity } from '../types/SignatureIdentity'

/**
 * The `_fbNif` / `_fbNombre` values the signature screen's script pre-fills.
 * A name may carry the other kind of quote, or its own escaped (O'DONNELL).
 */
export const parseSignatureIdentity = (html: string): SignatureIdentity => {
  const nif = /_fbNif\s*[=:]\s*(["'])((?:\\.|(?!\1)[^\\])*)\1/.exec(html)?.[2]
  const nombre = /_fbNombre\s*[=:]\s*(["'])((?:\\.|(?!\1)[^\\])*)\1/
    .exec(html)?.[2]
    ?.replaceAll(/\\(.)/g, '$1')
  if (!nif || !nombre)
    throw new Error(
      'AEAT: the notification page carries no _fbNif/_fbNombre (not a signature screen)',
    )
  return { nif, nombre }
}
