import { bestIndex } from './comparison';

describe('bestIndex', () => {
  it('returns the index of the smallest value in min mode', () => {
    expect(bestIndex([30, 10, 20], 'min')).toBe(1);
  });

  it('returns the index of the largest value in max mode', () => {
    expect(bestIndex([30, 10, 20], 'max')).toBe(0);
  });

  it('returns the first index on a tie', () => {
    expect(bestIndex([10, 10, 20], 'min')).toBe(0);
  });

  it('returns -1 for an empty list', () => {
    expect(bestIndex([], 'min')).toBe(-1);
  });
});
