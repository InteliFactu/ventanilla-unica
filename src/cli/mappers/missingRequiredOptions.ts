import type { CliOptions } from '../types/CliOptions'
import type { Command } from '../types/Command'

/** The required options of a command the command line left empty. */
export const missingRequiredOptions = (
  command: Command,
  options: CliOptions,
): string[] => (command.required ?? []).filter((name) => !options[name])
