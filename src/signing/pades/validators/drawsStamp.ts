import type { SignPdfOptions } from '../types/SignPdfOptions'

/** Whether the signature is visible: asked for, or implied by a stamp position or text. */
export const drawsStamp = (options: SignPdfOptions): boolean =>
  options.visible === true ||
  options.rect !== undefined ||
  options.text !== undefined
