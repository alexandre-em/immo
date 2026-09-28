interface Ranked {
  id: string;
  manualRank: number;
}

export function sortByManualRank<T extends Ranked>(items: T[]): T[] {
  return [...items].sort((a, b) => a.manualRank - b.manualRank);
}

export function getManualRankPosition(items: Ranked[], id: string): number {
  return sortByManualRank(items).findIndex(item => item.id === id) + 1;
}
