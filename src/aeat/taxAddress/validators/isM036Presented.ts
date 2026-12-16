/** Whether a 036 answer carries the AEAT's "Su presentación ha sido realizada con éxito" confirmation. */
export const isM036Presented = (text: string): boolean =>
  /realizada con (?:\\x[eE]9|é)xito/.test(text)
