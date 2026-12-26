/** Numeric tokens in text rounded to 9 significant digits, for committed goldens (D-009). */
export function quantizeText(s: string): string {
  return s.replace(/-?\d*\.\d+(?:e[-+]?\d+)?/g, (tok) =>
    String(Number(Number(tok).toPrecision(9))),
  );
}
