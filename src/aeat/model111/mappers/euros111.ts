export const euros111 = (digits: string): string =>
  String(Number(digits.slice(0, -2))) + ',' + digits.slice(-2)
