/**
 * The "Buscar dirección" button of one legal-entity address block: the last
 * one declared in the 6000 characters before its `streetType` widget.
 */
export const findAddressSearchButton = (
  html: string,
  streetType: string,
): string => {
  const window = 6000
  const anchor = html.indexOf(`id:'${streetType}'`)
  if (anchor < 0)
    throw new Error(
      `AEAT: the 036 form has no legal-entity address block ${streetType}`,
    )
  const before = html.slice(Math.max(0, anchor - window), anchor)
  const buttons = [
    ...before.matchAll(/Button','(\w+)',\{[^}]*label:'Buscar direcci/g),
  ]
  const uuid = buttons.at(-1)?.[1]
  if (!uuid) throw new Error('AEAT: 036 "Buscar dirección" button not found')
  return uuid
}
