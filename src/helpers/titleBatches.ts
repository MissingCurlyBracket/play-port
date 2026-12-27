const BATCH_SIZE = 3;

export function batchAt<T>(titles: T[], batch: number): T[] {
  return titles.slice(batch * BATCH_SIZE, (batch + 1) * BATCH_SIZE);
}

export function needsAnotherPage(loadedCount: number, batch: number): boolean {
  return loadedCount < (batch + 1) * BATCH_SIZE;
}

export function uniqueTitles<T extends { id: number }>(titles: T[]): T[] {
  const seen = new Set<number>();
  return titles.filter(({ id }) => {
    const isNew = !seen.has(id);
    seen.add(id);
    return isNew;
  });
}
