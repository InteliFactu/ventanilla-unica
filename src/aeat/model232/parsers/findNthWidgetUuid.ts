/** The uuid of the n-th (0-based) ZK widget with id `widgetId` in one answer: the 232 form declares its identification fields twice. */
export const findNthWidgetUuid = (
  html: string,
  widgetId: string,
  nth: number,
): string => {
  const mark = `id:'${widgetId}'`
  const uuids: string[] = []
  for (let at = html.indexOf(mark); at >= 0; at = html.indexOf(mark, at + 1)) {
    const uuid = /'(\w+)',\{[^\n{}]{0,200}$/.exec(
      html.slice(Math.max(0, at - 260), at),
    )?.[1]
    if (uuid) uuids.push(uuid)
  }
  const uuid = uuids[nth]
  if (!uuid) throw new Error(`AEAT: widget ${widgetId} not found`)
  return uuid
}
