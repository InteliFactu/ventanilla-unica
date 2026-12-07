import { describe, expect, it } from 'vitest'

import { cliHelpText } from './cliHelpText'
import type { Command } from './types/Command'

const command = (portal: string, action: string): Command => ({
  portal,
  action,
  description: `${portal} ${action} does it`,
  options: ['id'],
  required: ['id'],
  run: async () => Promise.resolve(null),
})

const commands = [command('aeat', 'deudas'), command('dehu', 'list')]

describe('cliHelpText', () => {
  it('explains one command with its usage line', () => {
    const text = cliHelpText(['dehu', 'list', '--help'], commands)
    expect(text).toContain('usage: ventanilla-unica dehu list --id')
    expect(text).toContain('dehu list does it')
  })

  it('lists only the commands of a portal', () => {
    const text = cliHelpText(['aeat', '--help'], commands)
    expect(text).toContain('aeat deudas')
    expect(text).not.toContain('dehu list')
  })

  it('lists every command for an unknown portal', () => {
    const text = cliHelpText(['nope'], commands)
    expect(text).toContain('aeat deudas')
    expect(text).toContain('dehu list')
  })
})
