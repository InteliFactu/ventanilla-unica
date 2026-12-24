/** Whether an AEAT answer is still the form waiting for the firma básica, so nothing in it proves a filing. */
export const isUnsentForm = (html: string): boolean =>
  /<input[^>]+\bname=['"]FIR['"]/i.test(html)
