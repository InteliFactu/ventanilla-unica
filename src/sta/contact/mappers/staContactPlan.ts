import type { StaContactQuery } from '../types/StaContactQuery'
import type { StaGateButton } from '../types/StaGateButton'

/**
 * What answering the gate does, from the step it offers first. Only "Guardar"
 * saves the data given; the other steps confirm what the sede already holds.
 */
export const staContactPlan = (
  host: string,
  step: StaGateButton,
  query: StaContactQuery,
): readonly string[] =>
  step.action === 'PERSCONTACT_ADD'
    ? [
        `Save contact data at ${host}: e-mail ${query.email}${query.phone ? `, phone ${query.phone}` : ''}`,
        'Then answer the gate: contact data correct, identification data accepted',
      ]
    : [
        `Press "${step.label}" at ${host}, which confirms the data the sede already holds; --correo and --telefono are not saved`,
      ]
