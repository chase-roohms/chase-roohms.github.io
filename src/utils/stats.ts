// Each data file contains the counts for every card. Share its request across
// concurrent lookups, and let the next visit retry if the file was unavailable.
export function createStatsLoader<T>(file: string) {
  const url = `https://raw.githubusercontent.com/chase-roohms/dev-stats/refs/heads/main/data/${file}`;
  let request: Promise<T | undefined> | undefined;

  return function loadStats() {
    request ??= fetch(url, { signal: AbortSignal.timeout(10000) })
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<T>;
      })
      .catch(() => {
        request = undefined;
        return undefined;
      });
    return request;
  };
}
