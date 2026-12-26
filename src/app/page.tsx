import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { ErrorMessage } from "@/components/error-message";
import { Loading } from "@/components/loading";
import { fetchLabels } from "@/lib/fetch-labels";
import { buildNameSearch, labelName } from "@/lib/openfda";
import {
  parsePage,
  resultsHref,
  resultSummary,
  toUsName,
} from "@/lib/search";

const LIMIT = 12;

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <h1>Find a medicine</h1>
      <p className="muted">Search US labels by brand or generic name.</p>
      <Suspense fallback={<Loading text="Loading search…" />}>
        <Search searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Search({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  const { q, page: pageParam } = await searchParams;
  const page = parsePage(pageParam);
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";

  return (
    <>
      <Form action="/" className="search" role="search">
        <label htmlFor="q">Medicine name</label>
        <div>
          <input
            key={query}
            id="q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="e.g. ibuprofen"
            maxLength={100}
            required
          />
          <button type="submit">Search</button>
        </div>
      </Form>
      {query && (
        // The key resets the error and loading states for each new search.
        <ErrorMessage key={`${query}:${page}`}>
          <Suspense fallback={<Loading text="Searching medicines…" />}>
            <Results query={query} page={page} />
          </Suspense>
        </ErrorMessage>
      )}
    </>
  );
}

async function Results({ query, page }: { query: string; page: number }) {
  const usName = toUsName(query);
  const search = buildNameSearch(usName ?? query);
  const { total, labels } = search
    ? await fetchLabels(search, LIMIT, (page - 1) * LIMIT)
    : { total: 0, labels: [] };

  const note = usName && (
    <p role="status">
      Showing results for <strong>{usName}</strong>
    </p>
  );

  if (labels.length === 0) {
    return (
      <>
        {note}
        {page > 1 ? (
          <p className="message" role="status">
            There is no page {page}.{" "}
            <Link href={resultsHref(query, 1)}>Go to the first page</Link>
          </p>
        ) : (
          <p className="message" role="status">
            No medicines found for “{query}”. Check the spelling or try the
            generic name.
          </p>
        )}
      </>
    );
  }

  // Carried to the details page, so its back link can return here.
  const from = resultsHref(query, page).slice(1);
  const hasNext = page * LIMIT < total;

  return (
    <section>
      {note}
      <p className="muted" role="status">
        {resultSummary(total, labels.length, page, LIMIT)}
      </p>
      <ul className="results">
        {labels.map((label) => (
          <li key={label.set_id}>
            <Link href={`/medicine/${label.set_id}${from}`}>
              <strong>{labelName(label)}</strong>
              <span>{label.openfda?.generic_name?.join(", ")}</span>
              <span className="muted">
                {label.openfda?.manufacturer_name?.[0]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {(page > 1 || hasNext) && (
        <nav className="pages" aria-label="Result pages">
          {page > 1 && (
            <Link href={resultsHref(query, page - 1)}>← Previous</Link>
          )}
          <span className="muted">Page {page}</span>
          {hasNext && (
            <Link href={resultsHref(query, page + 1)} className="next">
              Next →
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
