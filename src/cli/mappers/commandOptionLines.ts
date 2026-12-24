import type { Command } from '../types/Command'
import { commandListedOptions } from './commandListedOptions'
import { commandOptionNote } from './commandOptionNote'

/** One aligned line per option of a command, with what to write in it. */
export const commandOptionLines = (command: Command): readonly string[] => {
  const names = commandListedOptions(command)
  const width = Math.max(...names.map((name) => name.length))
  return names.map((name) =>
    `  --${name.padEnd(width)}  ${commandOptionNote(command, name) ?? ''}`.trimEnd(),
  )
}
