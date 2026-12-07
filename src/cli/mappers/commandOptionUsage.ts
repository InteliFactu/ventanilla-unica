import type { Command } from '../types/Command'
import { commandOptionNames } from './commandOptionNames'

/**
 * The command's options as a usage line shows them: required ones bare,
 * optional ones in brackets, `--confirmar` with the only value it takes.
 */
export const commandOptionUsage = (command: Command): string[] => {
  const required = command.required ?? []
  const own = commandOptionNames(command).map((name) => {
    const flag = name === 'confirmar' ? '--confirmar si' : `--${name}`
    return required.includes(name) ? flag : `[${flag}]`
  })
  const globals = required.filter(
    (name) => !commandOptionNames(command).includes(name),
  )
  return [...own, ...globals.map((name) => `--${name}`)]
}
