/** What each command effect means, in the words a command's help uses. */
export const commandEffectNotes = {
  read: 'Reads only.',
  emit: 'Asks the portal to generate a document; it changes nothing, but may count against a daily limit.',
  sign: 'Signs a local file with the holder key; it talks to no portal.',
  write:
    'An act with effect at the administration: without --confirmar si it only prints its plan.',
} as const
