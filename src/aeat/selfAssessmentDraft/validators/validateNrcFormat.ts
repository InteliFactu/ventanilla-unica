/** A 303 NRC is `303` plus 19 characters; refuse anything else before opening the form. */
export const validateNrcFormat = (nrc: string | undefined): void => {
  if (nrc !== undefined && !/^303[A-Z0-9]{19}$/.test(nrc))
    throw new Error('Invalid modelo 303 NRC')
}
