/** A synthetic ZK button widget with the given attributes. */
export const zkTestButton = (uuid: string, attrs: string): string =>
  String.raw`['zul.wgt.Button','${uuid}',{${attrs}},{},[]]`
