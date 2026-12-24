import type { Command } from '../types/Command'
import { commandListedOptions } from './commandListedOptions'

/**
 * The command's options as a usage line shows them: required ones bare,
 * optional ones in brackets, `--confirmar` with the only value it takes.
 */
export const commandOptionUsage = (command: Command): string[] =>
  commandListedOptions(command).map((name) => {
    const flag = name === 'confirmar' ? '--confirmar si' : `--${name}`
    return command.required?.includes(name) ? flag : `[${flag}]`
  })
