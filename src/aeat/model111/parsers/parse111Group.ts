import { euros111 } from '../mappers/euros111'

export const parse111Group = (record: string): string =>
  [
    String(Number(record.slice(0, 8))),
    euros111(record.slice(8, 25)),
    euros111(record.slice(25)),
  ].join('/')
