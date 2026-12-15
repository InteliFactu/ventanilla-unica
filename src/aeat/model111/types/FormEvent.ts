export type FormEvent = readonly [
  string,
  'onChange' | 'onSelect' | 'onClick' | 'onCheck',
  Readonly<Record<string, unknown>>,
]
