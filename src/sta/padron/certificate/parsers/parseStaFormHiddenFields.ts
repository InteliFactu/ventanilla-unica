/** The hidden inputs of the STA `webAppPageForm`, which the page's own script posts along with every event. */
export const parseStaFormHiddenFields = (
  html: string,
): Readonly<Record<string, string>> =>
  Object.fromEntries(
    [
      ...html.matchAll(
        /<input type="hidden" id="([^"]+)" name="\1"(?: value="([^"]*)")?\s*\/>/g,
      ),
    ].map((match) => [match[1] ?? '', match[2] ?? '']),
  )
