/** The parts of an openFDA drug label that this app reads. Any field can be missing. */
export type DrugLabel = {
  set_id: string;
  effective_time?: string;
  active_ingredient?: string[];
  purpose?: string[];
  indications_and_usage?: string[];
  dosage_and_administration?: string[];
  warnings?: string[];
  boxed_warning?: string[];
  adverse_reactions?: string[];
  openfda?: {
    brand_name?: string[];
    generic_name?: string[];
    manufacturer_name?: string[];
    product_type?: string[];
    route?: string[];
  };
};

export type LabelResponse = {
  meta: { results: { skip: number; limit: number; total: number } };
  results: DrugLabel[];
};

export type LabelResult = { total: number; labels: DrugLabel[] };

/**
 * Turns user text into an openFDA search. Only letters and digits are kept, so
 * query syntax typed by a user cannot change the search. Null if nothing is left.
 */
export function buildNameSearch(text: string): string | null {
  const words = text.slice(0, 100).toLowerCase().match(/[a-z0-9]+/g);
  if (!words) return null;
  return words
    .map((w) => `(openfda.brand_name:${w}* OR openfda.generic_name:${w}*)`)
    .join(" AND ");
}

/** Label ids are UUIDs. Null for anything else. */
export function buildIdSearch(id: string): string | null {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)
    ? `set_id:"${id}"`
    : null;
}

export function labelName(label: DrugLabel): string {
  return (
    label.openfda?.brand_name?.[0] ??
    label.openfda?.generic_name?.[0] ??
    "Unnamed medicine"
  );
}

/** openFDA dates look like 20260131. */
export function formatDate(value: string | undefined): string | null {
  const m = value?.match(/^(\d{4})(\d{2})(\d{2})$/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}
