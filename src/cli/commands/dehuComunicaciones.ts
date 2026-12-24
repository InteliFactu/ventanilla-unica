import type { CertificateIdentity } from '../../certificate/types/CertificateIdentity'
import { communicationsCollection } from '../../dehu/api/communicationsCollection'
import { listCommunications } from '../../dehu/communications/listCommunications'
import { downloadNotificationDocuments } from '../../dehu/documents/downloadNotificationDocuments'
import { selectDehuListingNif } from '../../dehu/notifications/selectors/selectDehuListingNif'
import type { HttpClient } from '../../http/types/HttpClient'
import type { CliOptions } from '../types/CliOptions'
import type { Command } from '../types/Command'

/** `ventanilla-unica dehu comunicaciones`: the holder's DEHU communications, and their documents with --out. */
export const dehuComunicaciones: Command = {
  portal: 'dehu',
  action: 'comunicaciones',
  description:
    "List the holder's DEHU communications (comunicaciones, such as an embargo lift, which never appear among the notifications); with --out, download each one's document. A communication carries no comparecencia and no deadline",
  options: ['year', 'id', 'nif'],
  run: async (
    client: HttpClient,
    options: CliOptions,
    identity?: CertificateIdentity,
  ): Promise<unknown> => {
    const rawYear = options['year']
    const year =
      rawYear === undefined ? new Date().getFullYear() : Number(rawYear)
    if (!Number.isInteger(year))
      throw new Error('--year must be a whole year number, e.g. 2026')
    const expectedNif = selectDehuListingNif(options['nif'], identity)
    const outDir = options['out']
    if (outDir === undefined)
      return listCommunications(client, { year, expectedNif })
    const rawIds = options['id']
    const ids =
      rawIds === undefined
        ? undefined
        : rawIds
            .split(',')
            .map((id) => id.trim())
            .filter((id) => id !== '')
    return downloadNotificationDocuments(
      client,
      { year, ids, expectedNif, collection: communicationsCollection },
      outDir,
    )
  },
}
