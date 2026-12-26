import { cacheLife } from "next/cache";
import type { LabelResponse, LabelResult } from "./openfda";

const API_URL = "https://api.fda.gov/drug/label.json";

/** The app's one API call. The list and details pages both use it. */
export async function fetchLabels(
  search: string,
  limit: number,
  skip = 0,
): Promise<LabelResult> {
  "use cache";
  cacheLife("hours");

  const params = new URLSearchParams({
    search,
    limit: String(limit),
    skip: String(skip),
  });
  const res = await fetch(`${API_URL}?${params}`, {
    signal: AbortSignal.timeout(10_000),
  });

  // openFDA answers 404 when a search has no matches.
  if (res.status === 404) return { total: 0, labels: [] };
  if (!res.ok) throw new Error(`openFDA responded with ${res.status}`);

  const data = (await res.json()) as LabelResponse;
  return { total: data.meta.results.total, labels: data.results };
}
