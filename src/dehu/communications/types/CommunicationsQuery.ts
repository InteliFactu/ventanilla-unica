/** What one `listCommunications` call reads: the year to sweep, and the holder the session must belong to. */
export type CommunicationsQuery = {
  readonly year: number
  /** Reject a DEHU session whose authenticated holder differs from this NIF. */
  readonly expectedNif?: string | undefined
}
