import type { StaPadronCertificateButton } from '../types/StaPadronCertificateButton'

/** The certificate buttons of the padrón page: the anchors whose IMPRIMIR event sends an `EPOB_VC_*` code. */
export const parseStaPadronCertificateButtons = (
  html: string,
): readonly StaPadronCertificateButton[] =>
  [
    ...html.matchAll(
      /'IMPRIMIR',\s*'(EPOB_VC_\d+)'[\s\S]*?<span class="a-text">([^<]*)<\/span>/g,
    ),
  ].map((match) => ({
    code: match[1] ?? '',
    label: (match[2] ?? '').trim(),
  }))
