/** Wraps any integer index into [0, n) so carousels loop in both directions. */
export function wrapIndex(i: number, n: number): number {
  return ((i % n) + n) % n;
}
