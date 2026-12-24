/* eslint-disable security/detect-non-literal-fs-filename -- every path is one this test built under its own temp dir */
import { mkdtemp, readFile, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { guardAct } from './guardAct'
import { keepAfterAct } from './keepAfterAct'
import { prepareOutDir } from './prepareOutDir'
import { writeNewFile } from './writeNewFile'

const tempDir = async (): Promise<string> =>
  mkdtemp(join(tmpdir(), 'after-act-'))

describe('guardAct', () => {
  it('passes the answer through and adds the advice to a failure', async () => {
    await expect(
      guardAct('check first', async () => Promise.resolve(1)),
    ).resolves.toBe(1)
    await expect(
      guardAct('check first', async () => Promise.reject(new Error('timeout'))),
    ).rejects.toThrow('check first (cause: timeout)')
  })
})

describe('keepAfterAct', () => {
  it('turns a failure into saveError', async () => {
    await expect(
      keepAfterAct(async () => Promise.resolve({ path: 'x' })),
    ).resolves.toEqual({ path: 'x' })
    const failed = await keepAfterAct(async () =>
      Promise.reject<{ path: string }>(new Error('disk full')),
    )
    expect(failed.saveError).toMatch(/the act is done.*disk full/)
  })
})

describe('prepareOutDir', () => {
  it('creates the directory and refuses a file in its place', async () => {
    const dir = await tempDir()
    await prepareOutDir(undefined)
    await prepareOutDir(join(dir, 'a', 'b'))
    expect((await stat(join(dir, 'a', 'b'))).isDirectory()).toBe(true)
    await writeFile(join(dir, 'file'), '')
    await expect(prepareOutDir(join(dir, 'file'))).rejects.toThrow('EEXIST')
  })
})

describe('writeNewFile', () => {
  it('keeps every copy, readable only by its owner', async () => {
    const dir = await tempDir()
    const first = await writeNewFile(dir, 'r.pdf', 'one')
    const second = await writeNewFile(dir, 'r.pdf', 'two')
    expect([first, second]).toEqual([join(dir, 'r.pdf'), join(dir, 'r-2.pdf')])
    expect(await readFile(first, 'utf8')).toBe('one')
    expect(await readFile(second, 'utf8')).toBe('two')
    expect((await stat(first)).mode & 0o777).toBe(0o600)
  })
})
