/** Names used in India, mapped to the names on US labels. */
const US_NAMES: Record<string, string> = {
  paracetamol: "acetaminophen",
  salbutamol: "albuterol",
  adrenaline: "epinephrine",
  noradrenaline: "norepinephrine",
  lignocaine: "lidocaine",
  frusemide: "furosemide",
  glibenclamide: "glyburide",
  pethidine: "meperidine",
  rifampicin: "rifampin",
  thyroxine: "levothyroxine",
  // Indian brand names
  crocin: "acetaminophen",
  dolo: "acetaminophen",
};

/** The search text with Indian names swapped for US ones. Null if none matched. */
export function toUsName(text: string): string | null {
  let changed = false;
  const result = text
    .trim()
    .toLowerCase()
    // "Dolo 650": the strength is not part of any US label name.
    .replace(/\b(crocin|dolo)\b[\s-]*\d+(\s*mg)?\b/g, "$1")
    .replace(/[a-z0-9]+/g, (word) => {
      if (!Object.hasOwn(US_NAMES, word)) return word;
      changed = true;
      return US_NAMES[word];
    });
  return changed ? result : null;
}

// openFDA rejects a skip above 25000.
const MAX_PAGE = Math.floor(25_000 / 12) + 1;

/** The page number from the URL. Anything that is not a positive integer is 1. */
export function parsePage(value: string | string[] | undefined): number {
  const text = Array.isArray(value) ? value[0] : value;
  const page = Number(text);
  return Number.isInteger(page) && page > 0 ? Math.min(page, MAX_PAGE) : 1;
}

export function resultSummary(
  total: number,
  count: number,
  page: number,
  pageSize: number,
): string {
  if (total === 1) return "1 label";
  if (count === total) return `Showing ${total} labels`;

  const first = (page - 1) * pageSize + 1;
  const last = first + count - 1;
  const range = first === last ? `${first}` : `${first}–${last}`;
  return `Showing ${range} of ${total.toLocaleString("en-US")} labels`;
}

/** The list page URL, or the query string to add to a details link. */
export function resultsHref(query: string, page: number): string {
  if (!query) return "/";
  const params = new URLSearchParams({ q: query });
  if (page > 1) params.set("page", String(page));
  return `/?${params}`;
}
