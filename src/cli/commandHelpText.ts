import { commandEffectNotes } from './commandEffectNotes'
import { commandListedOptions } from './mappers/commandListedOptions'
import { commandOptionLines } from './mappers/commandOptionLines'
import { commandOptionUsage } from './mappers/commandOptionUsage'
import type { Command } from './types/Command'

/** The help of one command: its usage line, what it does and what to write in each option. */
export const commandHelpText = (command: Command): string =>
  [
    `usage: ventanilla-unica ${command.portal} ${command.action} ${commandOptionUsage(command).join(' ')}`.trimEnd(),
    '',
    command.description,
    '',
    commandEffectNotes[command.effect ?? 'read'],
    'Options in brackets are optional; the others are required.',
    ...commandOptionLines(command),
    ...(command.nifFromCertificate
      ? [
          "[--nif] defaults to the NIF the certificate acts for (the entity on a representative's certificate); " +
            (command.holderOnly
              ? 'this portal answers only for that holder, so another NIF is refused.'
              : 'pass it only to act for someone else.'),
        ]
      : []),
    ...(command.needsCertificate === false || command.login === 'password'
      ? []
      : [
          'Every command also takes --cert cert.pem --key key.pem or --p12 cert.p12 (or VENTANILLA_UNICA_CERT and VENTANILLA_UNICA_KEY, or VENTANILLA_UNICA_P12 with VENTANILLA_UNICA_P12_PASSPHRASE).',
        ]),
    ...(commandListedOptions(command).includes('out')
      ? []
      : ['Every command takes [--out dir] where it saves files.']),
  ].join('\n')
