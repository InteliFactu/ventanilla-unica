import { commandEffectNotes } from './commandEffectNotes'
import { commandOptionUsage } from './mappers/commandOptionUsage'
import type { Command } from './types/Command'

/** The help of one command: its usage line, what it does and what each kind of option means. */
export const commandHelpText = (command: Command): string =>
  [
    `usage: ventanilla-unica ${command.portal} ${command.action} ${commandOptionUsage(command).join(' ')}`.trimEnd(),
    '',
    command.description,
    '',
    commandEffectNotes[command.effect ?? 'read'],
    'Options in brackets are optional; the others are required.',
    ...(command.nifFromCertificate
      ? [
          "[--nif] defaults to the NIF the certificate acts for (the entity on a representative's certificate); pass it only to act for someone else.",
        ]
      : []),
    ...(command.needsCertificate === false || command.login === 'password'
      ? []
      : [
          'Every command also takes --cert cert.pem --key key.pem (or VENTANILLA_UNICA_CERT and VENTANILLA_UNICA_KEY).',
        ]),
    'Every command takes [--out dir] where it saves files.',
  ].join('\n')
