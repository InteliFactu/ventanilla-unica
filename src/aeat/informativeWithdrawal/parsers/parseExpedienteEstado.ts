import { htmlToText } from '../../../html/htmlToText'

/** The `ESTADO:` of an expediente detail page. */
export const parseExpedienteEstado = (html: string): string | undefined => {
  const cell =
    /ESTADO:<\/strong>(?:&nbsp;|\s)*<span[^>]*>([^<]*)<\/span>/i.exec(html)?.[1]
  return cell === undefined ? undefined : htmlToText(cell)
}
