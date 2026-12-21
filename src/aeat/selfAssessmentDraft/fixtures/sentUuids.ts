import type { Mock } from 'vitest'

import type { HttpClient } from '../../../http/types/HttpClient'

/** The widget, or for a desktop event the command, of every request the fake client saw. */
export const sentUuids = (request: Mock<HttpClient['request']>): unknown[] =>
  request.mock.calls.map(([, o]) => o?.form?.['uuid_0'] ?? o?.form?.['cmd_0'])
