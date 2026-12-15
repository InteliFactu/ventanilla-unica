/**
 * The password rule of the sign-up form (`api/validate/password-format`
 * checks the same server side): 8 to 30 characters meeting three of four
 * classes. It comes from `VENTANILLA_UNICA_ABONADO_PASSWORD`, never an option.
 */
export const validateAbonadoPassword = (
  password: string | undefined,
): string => {
  if (password === undefined || password === '')
    throw new Error(
      'set VENTANILLA_UNICA_ABONADO_PASSWORD to the password of the new account (store it in 1Password first)',
    )
  const classes = [/[A-Z]/, /[a-z]/, /\d/, /[\W_]/].filter((rule) =>
    rule.test(password),
  ).length
  if (password.length < 8 || password.length > 30 || classes < 3)
    throw new Error(
      'the password must have 8 to 30 characters and three of: upper case, lower case, digit, symbol',
    )
  return password
}
