import { spawnSync } from 'node:child_process'

/**
 * Whether xmlsec1 is installed, so the tests that shell out to it can run. The
 * GitHub workflows install it: there a missing binary fails the run, because
 * skipped tests would let signatures that do not verify be published.
 */
export const hasXmlsec = ((): boolean => {
  const found = spawnSync('xmlsec1', ['--version']).status === 0
  if (!found && process.env['GITHUB_ACTIONS'])
    throw new Error('xmlsec1 is missing: the signature tests cannot be skipped')
  return found
})()
