import { ownOptionNotes } from '../optionNotes/ownOptionNotes'
import { sharedOptionNotes } from '../optionNotes/sharedOptionNotes'
import type { Command } from '../types/Command'

/** What to write in one option of a command: its own note, or the one every command shares. */
export const commandOptionNote = (
  command: Command,
  name: string,
): string | undefined =>
  ownOptionNotes[`${command.portal} ${command.action} ${name}`] ??
  sharedOptionNotes[name]
