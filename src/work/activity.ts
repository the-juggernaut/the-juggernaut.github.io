const dayMs = 86_400_000;
const monthYear = new Intl.DateTimeFormat('en', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export interface Activity {
  start: string;
  end: string;
  contributions: number[];
}

// Entries are consecutive UTC calendar days, including both endpoints.
export function summarize({ start, end, contributions }: Activity) {
  const first = Date.parse(start);
  const last = Date.parse(end);
  if (
    !Array.isArray(contributions) ||
    contributions.length === 0 ||
    contributions.length !== (last - first) / dayMs + 1 ||
    contributions.some((n) => !Number.isSafeInteger(n) || n < 0)
  ) {
    throw new Error('Expected a nonnegative contribution count for each day of the snapshot');
  }

  return {
    weeks: Math.ceil(contributions.length / 7),
    range: `${monthYear.format(first)} – ${monthYear.format(last)}`,
    total: contributions.reduce((sum, n) => sum + n, 0),
    days: contributions.map((count, index) => ({
      date: new Date(first + index * dayMs),
      count,
      level: [1, 4, 8, 15].filter((min) => count >= min).length,
    })),
  };
}
