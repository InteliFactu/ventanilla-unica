/**
 * The NIF a certificate acts for: the represented entity's
 * (`organizationIdentifier=VATES-…`) on a representative's certificate,
 * otherwise the holder's own (`serialNumber=IDCES-…`).
 */
export const subjectHolderNif = (subject: string): string | undefined =>
  /organizationIdentifier=VATES-([0-9A-Z]{9})/.exec(subject)?.[1] ??
  /serialNumber=IDCES-([0-9A-Z]{9})/.exec(subject)?.[1]
