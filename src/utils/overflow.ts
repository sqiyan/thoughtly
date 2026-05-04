export const OVERFLOW_THRESHOLD = 15;

export function shouldSplitReview(count: number): boolean {
  return count > OVERFLOW_THRESHOLD;
}

export function splitFirstHalf(count: number): number {
  return Math.ceil(count / 2);
}
