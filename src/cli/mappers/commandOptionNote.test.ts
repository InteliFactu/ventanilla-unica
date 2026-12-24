import { describe, expect, it } from 'vitest'

import { commandHelpText } from '../commandHelpText'
import { commandRegistry } from '../commandRegistry'
import { ownOptionNotes } from '../optionNotes/ownOptionNotes'
import { sharedOptionNotes } from '../optionNotes/sharedOptionNotes'
import { commandListedOptions } from './commandListedOptions'
import { commandOptionNote } from './commandOptionNote'

const listed = commandRegistry.flatMap((command) =>
  commandListedOptions(command).map((name) => ({
    command,
    name,
    own: `${command.portal} ${command.action} ${name}`,
  })),
)

describe('commandOptionNote', () => {
  it('has a note for every option of every command', () => {
    expect(
      listed
        .filter(({ command, name }) => !commandOptionNote(command, name))
        .map(({ own }) => own),
    ).toEqual([])
  })

  it('keeps no note that the help never shows', () => {
    const own = new Set(listed.map((option) => option.own))
    const shared = new Set(
      listed
        .filter((option) => !(option.own in ownOptionNotes))
        .map(({ name }) => name),
    )
    expect(Object.keys(ownOptionNotes).filter((key) => !own.has(key))).toEqual(
      [],
    )
    expect(
      Object.keys(sharedOptionNotes).filter((key) => !shared.has(key)),
    ).toEqual([])
  })

  it('prefers the note of the command and prints it in its help', () => {
    const signing = commandRegistry.find(
      ({ portal, action }) => portal === 'firmar' && action === 'pdf',
    )
    const help = signing ? commandHelpText(signing) : ''
    expect(help).toContain('  --out       path of the signed PDF to write')
    expect(help).toContain('  --in        path of the file to sign')
    expect(help).not.toContain('[--out dir]')
  })
})
