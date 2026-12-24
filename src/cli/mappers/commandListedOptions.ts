import type { Command } from '../types/Command'
import { commandOptionNames } from './commandOptionNames'

/** The options a command's help lists: the ones it accepts, then the global ones it cannot run without. */
export const commandListedOptions = (command: Command): readonly string[] => [
  ...new Set([...commandOptionNames(command), ...(command.required ?? [])]),
]
