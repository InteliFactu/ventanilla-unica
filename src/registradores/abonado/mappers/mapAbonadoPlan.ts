import type { PreparedAbonado } from '../types/PreparedAbonado'
import type { WalletTerms } from '../types/WalletTerms'

/** The plan lines: what was found, every field the sign-up would post and what is left out. */
export const mapAbonadoPlan = (
  prepared: PreparedAbonado,
  wallet: WalletTerms,
): string[] => {
  const { holder, page, sociedad } = prepared
  return [
    `holder: ${holder.nombre} ${holder.apellido1} ${holder.apellido2} (${holder.idNif}), representative of ${sociedad.name} (${holder.nifSociedad}); already abonado: ${String(holder.isAbonated)}`,
    `sede services: ${page.services.map((service) => `${service.value} = ${service.label}`).join(' | ')}`,
    'only PROPIEDAD (information services, prepaid Cartera virtual) is signed up here; "Presentar telemáticamente un documento" is not part of this form: the sede links it to the legacy Registro Online (https://www.registradores.org/registroonline/service/alta.seam?s=t)',
    `wallet: ${page.walletNotice ?? 'no notice on the page'}${wallet.minimumEur === undefined ? '' : `; terms 11.7 minimum ${String(wallet.minimumEur)} EUR`}`,
    `POST ${page.action} (the form is guarded by ${page.captchaSiteKey === undefined ? 'no captcha' : `reCAPTCHA site key ${page.captchaSiteKey}`}; submitting needs --captcha and VENTANILLA_UNICA_ABONADO_PASSWORD):`,
    ...Object.entries(prepared.fields).map(
      ([name, value]) => `  ${name}=${value}`,
    ),
    '  pass_confirmation=<password> pass=<password> pass_encrypt= g-recaptcha-response=<--captcha>',
  ]
}
