import { getManualRankPosition, sortByManualRank } from './ranking';

const items = [
  { id: 'a', manualRank: 2 },
  { id: 'b', manualRank: 0 },
  { id: 'c', manualRank: 1 },
];

describe('sortByManualRank', () => {
  it('sorts ascending by manualRank without mutating the input', () => {
    const sorted = sortByManualRank(items);
    expect(sorted.map(i => i.id)).toEqual(['b', 'c', 'a']);
    expect(items.map(i => i.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('getManualRankPosition', () => {
  it('returns the 1-based position after sorting', () => {
    expect(getManualRankPosition(items, 'b')).toBe(1);
    expect(getManualRankPosition(items, 'c')).toBe(2);
    expect(getManualRankPosition(items, 'a')).toBe(3);
  });

  it('returns 0 for an id that is not in the list', () => {
    expect(getManualRankPosition(items, 'missing')).toBe(0);
  });
});
