import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fetchLabels } from "@/lib/fetch-labels";
import {
  buildIdSearch,
  formatDate,
  labelName,
  type DrugLabel,
} from "@/lib/openfda";
import { parsePage, resultsHref } from "@/lib/search";

export const metadata: Metadata = { title: "Medicine details" };

const SECTIONS = [
  ["boxed_warning", "Boxed warning"],
  ["active_ingredient", "Active ingredient"],
  ["purpose", "Purpose"],
  ["indications_and_usage", "Uses"],
  ["dosage_and_administration", "Dosage"],
  ["warnings", "Warnings"],
  ["adverse_reactions", "Side effects"],
] as const satisfies readonly (readonly [keyof DrugLabel, string])[];

export default async function MedicinePage({
  params,
  searchParams,
}: PageProps<"/medicine/[id]">) {
  const { id } = await params;
  const search = buildIdSearch(id);
  if (!search) notFound();

  const label = (await fetchLabels(search, 1)).labels[0];
  if (!label) notFound();

  const facts = [
    ["Generic name", label.openfda?.generic_name?.join(", ")],
    ["Manufacturer", label.openfda?.manufacturer_name?.join(", ")],
    ["Type", label.openfda?.product_type?.join(", ")],
    ["Route", label.openfda?.route?.join(", ")],
    ["Label date", formatDate(label.effective_time)],
  ].filter(([, value]) => value);

  return (
    <article>
      <Suspense fallback={<NewSearchLink />}>
        <BackLink searchParams={searchParams} />
      </Suspense>
      <h1>{labelName(label)}</h1>
      <dl>
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {SECTIONS.map(([field, title]) => {
        const text = label[field];
        return (
          text && (
            <section key={field}>
              <h2>{title}</h2>
              {text.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </section>
          )
        );
      })}
    </article>
  );
}

function NewSearchLink() {
  return (
    <Link href="/" className="back">
      ← New search
    </Link>
  );
}

/** Returns to the results the visitor came from, if the URL says which. */
async function BackLink({
  searchParams,
}: Pick<PageProps<"/medicine/[id]">, "searchParams">) {
  const { q, page } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim();
  if (!query) return <NewSearchLink />;

  return (
    <Link href={resultsHref(query, parsePage(page))} className="back">
      ← Back to results
    </Link>
  );
}
