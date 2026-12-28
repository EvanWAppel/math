const { cos } = Math;

/** Riemann sum of cos over [0, b] with n rectangles, sampled at fraction m of each (0, ½, 1). */
export const riemann = (n: number, b: number, m: number): number => {
  let t = 0;
  for (let i = 0; i < n; i++) t += cos((b * (i + m)) / n);
  return (t * b) / n;
};

/** The Maclaurin polynomial of sine with n terms (degree 2n − 1). */
export const poly = (n: number, x: number): number => {
  let t = x,
    s = x;
  for (let k = 1; k < n; k++) {
    t *= (-x * x) / (2 * k * (2 * k + 1));
    s += t;
  }
  return s;
};
