import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { ErrorMessage } from "@/components/error-message";
import { Loading } from "@/components/loading";
import { fetchLabels } from "@/lib/fetch-labels";
import { buildNameSearch, labelName } from "@/lib/openfda";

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
  const { q } = await searchParams;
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
        <ErrorMessage key={query}>
          <Suspense fallback={<Loading text="Searching medicines…" />}>
            <Results query={query} />
          </Suspense>
        </ErrorMessage>
      )}
    </>
  );
}

async function Results({ query }: { query: string }) {
  const search = buildNameSearch(query);
  const { total, labels } = search
    ? await fetchLabels(search, LIMIT)
    : { total: 0, labels: [] };

  if (labels.length === 0) {
    return (
      <p className="message" role="status">
        No medicines found for “{query}”. Check the spelling or try the generic
        name.
      </p>
    );
  }

  return (
    <section>
      <p className="muted" role="status">
        Showing {labels.length} of {total.toLocaleString("en-US")} labels
      </p>
      <ul className="results">
        {labels.map((label) => (
          <li key={label.set_id}>
            <Link href={`/medicine/${label.set_id}`}>
              <strong>{labelName(label)}</strong>
              <span>{label.openfda?.generic_name?.join(", ")}</span>
              <span className="muted">
                {label.openfda?.manufacturer_name?.[0]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
