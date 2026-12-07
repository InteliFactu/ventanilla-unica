import { commandHelpText } from './commandHelpText'
import type { Command } from './types/Command'
import { usageText } from './usageText'

/**
 * The help that answers the command line: one command's own help, the list of
 * one portal's commands, or the whole list.
 */
export const cliHelpText = (
  argv: readonly string[],
  commands: readonly Command[],
): string => {
  const [portal, action] = argv
  const command = commands.find(
    (candidate) => candidate.portal === portal && candidate.action === action,
  )
  if (command) return commandHelpText(command)
  const portalCommands = commands.filter(
    (candidate) => candidate.portal === portal,
  )
  return usageText(portalCommands.length > 0 ? portalCommands : commands)
}
