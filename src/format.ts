/** Fixed decimals with a true minus sign; anything that rounds to zero prints unsigned. */
export const f = (v: number, d = 2): string => {
  const s = v.toFixed(d);
  return (+s === 0 ? (0).toFixed(d) : s).replace("-", "−");
};

/** One decimal, for SVG coordinates. */
export const n1 = (v: number | string): string => (+v).toFixed(1);
