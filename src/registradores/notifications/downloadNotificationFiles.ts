import { safeFileStem } from '../../dehu/documents/mappers/safeFileStem'
import type { WrittenNotificationFile } from '../../dehu/documents/types/WrittenNotificationFile'
import { writeNotificationFile } from '../../dehu/documents/writeNotificationFile'
import type { HttpClient } from '../../http/types/HttpClient'
import { fetchNotificationDocuments } from './fetchers/fetchNotificationDocuments'
import { fetchNotificationPdf } from './fetchers/fetchNotificationPdf'
import type { RegistradoresNotification } from './types/RegistradoresNotification'
import type { RegistradoresNotificationFiles } from './types/RegistradoresNotificationFiles'

/** Write the documents and the voucher of a readable notification; a failure is reported, not thrown, so what was saved is never lost. */
export const downloadNotificationFiles = async (
  client: HttpClient,
  notification: RegistradoresNotification,
  outDir: string,
): Promise<RegistradoresNotificationFiles> => {
  const { id } = notification
  const files: WrittenNotificationFile[] = []
  const errors: string[] = []
  const attempt = async (
    what: string,
    work: () => Promise<void>,
  ): Promise<void> => {
    try {
      await work()
    } catch (error) {
      errors.push(
        `${what}: ${error instanceof Error ? error.message : String(error)}`,
      )
    }
  }
  const save = async (path: string, suffix: string): Promise<void> => {
    const pdf = await fetchNotificationPdf(client, id, path)
    files.push(
      await writeNotificationFile(
        outDir,
        `${safeFileStem(id)}_${suffix}.pdf`,
        pdf.toString('base64'),
      ),
    )
  }
  await attempt('documents', async () => {
    const documents = await fetchNotificationDocuments(client, id)
    for (const [index, document] of documents.entries()) {
      const name = safeFileStem(
        (document.nombre ?? 'document').replace(/\.pdf$/i, ''),
      )
      await attempt(name, async () =>
        save(
          `contenido/documentos/${encodeURIComponent(document.idDocumento)}/fichero`,
          `${String(index + 1)}_${name}`,
        ),
      )
    }
  })
  if (notification.hasVoucher)
    await attempt('voucher', async () => save('acuse/fichero', 'acuse'))
  return { id, files, errors }
}
