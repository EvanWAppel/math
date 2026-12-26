/**
 * Long numeric tokens in text rounded to 9 significant digits, for committed goldens (D-009).
 * Tokens with 9 digits or fewer stay as written, so "0.50" and "1.000" keep their zeros.
 */
export function quantizeText(s: string): string {
  return s.replace(/-?\d*\.\d+(?:e[-+]?\d+)?/g, (tok) =>
    tok.replace(/[^\d]/g, "").replace(/^0+/, "").length > 9
      ? String(Number(Number(tok).toPrecision(9)))
      : tok,
  );
}
