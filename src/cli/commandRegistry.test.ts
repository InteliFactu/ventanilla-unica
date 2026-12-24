import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { buildTestIdentity } from '../signing/fixtures/buildTestIdentity'
import { commandHelpText } from './commandHelpText'
import { commandRegistry } from './commandRegistry'
import { globalCliOptions } from './globalCliOptions'
import { commandOptionNames } from './mappers/commandOptionNames'
import { withHolderNif } from './mappers/withHolderNif'
import { offlineHttpClient } from './offlineHttpClient'
import type { Command } from './types/Command'

const label = (command: Command): string =>
  `${command.portal} ${command.action}`

/** Options an error message says the command cannot do without. */
const demandedOptions = (message: string): string[] => {
  if (!/\b(?:is|are) required\b|\bneeds\b|^Provide\b/u.test(message)) return []
  const demand = message.replaceAll('--cert/--key', '').split(/\bwith\b/u)[0]
  return [...(demand ?? '').matchAll(/--([a-z][a-z0-9-]*)/gu)].map(
    (match) => match[1] ?? '',
  )
}

/** The options a README usage row writes outside brackets, by command. */
const readmeRequired = (file: string): Map<string, string[]> => {
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const readme = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')
  const rows = new Map<string, string[]>()
  for (const match of readme.matchAll(
    /`ventanilla-unica ([^ `]+) ([^ `]+)((?: [^`]*)?)`/gu,
  )) {
    let depth = 0
    let bare = ''
    for (const char of match[3] ?? '') {
      if (char === '[') depth += 1
      else if (char === ']') depth -= 1
      else if (depth === 0) bare += char
    }
    const names = [...bare.matchAll(/--([a-z][a-z0-9-]*)/gu)]
      .map((found) => found[1] ?? '')
      .filter((name) => name !== 'confirmar')
    rows.set(`${match[1] ?? ''} ${match[2] ?? ''}`, names.sort())
  }
  return rows
}

describe('commandRegistry', () => {
  it('requires only options the command accepts', () => {
    const failures = commandRegistry.flatMap((command) => {
      const accepted = [...commandOptionNames(command), ...globalCliOptions]
      return (command.required ?? [])
        .filter((name) => !accepted.includes(name))
        .map((name) => `${label(command)}: --${name}`)
    })
    expect(failures).toEqual([])
  })

  it('shows every option in the command help', () => {
    const failures = commandRegistry.flatMap((command) => {
      const help = commandHelpText(command)
      return commandOptionNames(command)
        .filter((name) => !help.includes(`--${name}`))
        .map((name) => `${label(command)}: --${name}`)
    })
    expect(failures).toEqual([])
  })

  it('says in the help that an emitting command may count against a daily limit', () => {
    const emitting = commandRegistry.filter((command) =>
      command.description.startsWith('Emit '),
    )
    expect(emitting.map((command) => label(command))).toEqual(
      expect.arrayContaining([
        'aeat certificado-censal',
        'aeat certificado-corriente',
        'sepe certificado',
        'tgss alta',
        'tgss bases',
        'tgss corriente',
        'tgss datos',
        'tgss deuda',
        'tgss empresario',
        'tgss nss',
        'tgss situacion',
        'tgss vida-laboral',
      ]),
    )
    for (const command of emitting)
      expect(commandHelpText(command)).toContain('against a daily limit')
  })

  it('refuses another --nif where the portal answers only for the holder', () => {
    expect(
      commandRegistry
        .filter((command) => command.holderOnly)
        .map((command) => label(command))
        .sort(),
    ).toEqual([
      'aeat certificado-censal',
      'aeat comparecer',
      'aeat pagos',
      'tgss corriente',
      'tgss deuda',
    ])
    for (const command of commandRegistry.filter((one) => one.holderOnly))
      expect(commandHelpText(command)).toContain('another NIF is refused')
  })

  it('takes --nif from the certificate only where one is loaded', () => {
    expect(
      commandRegistry
        .filter(
          (command) =>
            command.nifFromCertificate &&
            (command.needsCertificate === false ||
              command.login === 'password'),
        )
        .map((command) => label(command)),
    ).toEqual([])
  })

  it('declares as required every option the command refuses to run without', async () => {
    process.env['VENTANILLA_UNICA_RAYUELA_USUARIO'] ??= 'user'
    process.env['VENTANILLA_UNICA_RAYUELA_CLAVE'] ??= 'key'
    const identity = buildTestIdentity('IDCES-00000001R', '2.5.4.5')
    const failures: string[] = []
    for (const command of commandRegistry) {
      const required = command.required ?? []
      const options = withHolderNif(
        command,
        Object.fromEntries(required.map((name) => [name, 'x'])),
        identity,
      )
      const message = await Promise.race([
        command.run(offlineHttpClient, options, identity),
        // A command that retries a refused request waits; its first refusal is all this needs.
        new Promise((resolve) => setTimeout(resolve, 1000)),
      ]).then(
        () => '',
        (error: unknown) =>
          error instanceof Error ? error.message : String(error),
      )
      const accepted = [...commandOptionNames(command), 'out']
      const undeclared = demandedOptions(message).filter(
        (name) => accepted.includes(name) && !options[name],
      )
      if (undeclared.length > 0)
        failures.push(
          `${label(command)}: ${undeclared.join(', ')} (${message})`,
        )
    }
    expect(failures).toEqual([])
  }, 60_000)

  it.each(['README.md', 'README.es.md'])(
    'documents every command in %s with the same required options',
    (file) => {
      const rows = readmeRequired(file)
      const failures: string[] = []
      for (const command of commandRegistry) {
        const documented = rows.get(label(command))
        const required = [...(command.required ?? [])].sort().join(' ')
        if (documented === undefined)
          failures.push(`${label(command)}: no README row`)
        else if (documented.join(' ') !== required)
          failures.push(
            `${label(command)}: README requires "${documented.join(' ')}", the command "${required}"`,
          )
      }
      expect(failures).toEqual([])
    },
  )
})
