import { commandEffectTag } from './mappers/commandEffectTag'
import { commandLabelWidth } from './mappers/commandLabelWidth'
import { commandOptionUsage } from './mappers/commandOptionUsage'
import type { Command } from './types/Command'

/** The help text: one line per command plus the global options. */
export const usageText = (commands: readonly Command[]): string =>
  [
    'ventanilla-unica - client for the Spanish public administration portals, with your own certificate',
    '',
    'usage: ventanilla-unica <portal> <action> [--cert cert.pem --key key.pem | --p12 cert.p12] [--out dir] [options]',
    '',
    ...commands.map(
      (command) =>
        `  ${command.portal} ${command.action}`.padEnd(
          commandLabelWidth(commands),
        ) +
        command.description +
        commandEffectTag(command) +
        (commandOptionUsage(command).length > 0
          ? ` (${commandOptionUsage(command).join(' ')})`
          : ''),
    ),
    '',
    'The certificate is a PEM pair (--cert/--key, or VENTANILLA_UNICA_CERT and VENTANILLA_UNICA_KEY) or a PKCS#12 bundle (--p12, or VENTANILLA_UNICA_P12, passphrase in VENTANILLA_UNICA_P12_PASSPHRASE).',
    'Options in brackets are optional; the others are required. `ventanilla-unica <portal> --help` lists one portal, `ventanilla-unica <portal> <action> --help` explains one command.',
    "[--nif] defaults to the NIF the certificate acts for (the entity on a representative's certificate).",
    'Reads are the default. A [WRITE] command only prepares and prints its plan unless --confirmar si is given.',
  ].join('\n')
