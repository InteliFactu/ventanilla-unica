import { loadCertificateIdentity } from '../certificate/loadCertificateIdentity'
import { createHttpClient } from '../http/createHttpClient'
import { cliHelpText } from './cliHelpText'
import { commandOptionNames } from './mappers/commandOptionNames'
import { missingRequiredOptions } from './mappers/missingRequiredOptions'
import { withHolderNif } from './mappers/withHolderNif'
import { offlineHttpClient } from './offlineHttpClient'
import { parseCliOptions } from './parseCliOptions'
import type { Command } from './types/Command'

/**
 * Resolve the command from the first two words, parse its options, build the
 * holder's client and print the command's result as JSON on stdout.
 */
export const runCli = async (
  argv: readonly string[],
  commands: readonly Command[],
  write: (text: string) => void,
): Promise<number> => {
  const exitUsage = 2
  const [portal, action] = argv
  const command = commands.find(
    (candidate) => candidate.portal === portal && candidate.action === action,
  )
  const wantsHelp = argv.includes('--help') || argv.includes('-h')
  if (!command || wantsHelp) {
    write(cliHelpText(argv, commands) + '\n')
    return wantsHelp ? 0 : exitUsage
  }
  const options = parseCliOptions(argv.slice(2), commandOptionNames(command))
  const missing = missingRequiredOptions(command, options)
  if (missing.length > 0)
    throw new Error(
      `missing ${missing.map((name) => `--${name}`).join(', ')}; see \`ventanilla-unica ${command.portal} ${command.action} --help\``,
    )
  if (command.needsCertificate === false) {
    const offline = await command.run(offlineHttpClient, options)
    write(JSON.stringify(offline, null, 2) + '\n')
    return 0
  }
  const identity =
    command.login === 'password'
      ? undefined
      : await loadCertificateIdentity({
          cert: options['cert'],
          key: options['key'],
          p12: options['p12'],
        })
  const result = await command.run(
    createHttpClient(identity),
    withHolderNif(command, options, identity),
    identity,
  )
  write(JSON.stringify(result, null, 2) + '\n')
  return 0
}
