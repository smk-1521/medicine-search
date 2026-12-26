import assert from "node:assert/strict";
import { test } from "node:test";
import { buildIdSearch, buildNameSearch, formatDate, labelName } from "./openfda.ts";

test("buildNameSearch matches brand or generic name by prefix", () => {
  assert.equal(
    buildNameSearch(" Advil "),
    "(openfda.brand_name:advil* OR openfda.generic_name:advil*)",
  );
});

test("buildNameSearch requires every word", () => {
  assert.equal(buildNameSearch("advil cold")?.split(" AND ").length, 2);
});

test("buildNameSearch strips query syntax", () => {
  assert.equal(
    buildNameSearch('a"):*'),
    "(openfda.brand_name:a* OR openfda.generic_name:a*)",
  );
  assert.equal(buildNameSearch('  "*  '), null);
});

test("buildIdSearch accepts only UUIDs", () => {
  const id = "030d9bca-a934-6ef9-e063-6394a90a8277";
  assert.equal(buildIdSearch(id), `set_id:"${id}"`);
  assert.equal(buildIdSearch(`${id}" OR x`), null);
});

test("labelName falls back when names are missing", () => {
  const openfda = { generic_name: ["IBUPROFEN"] };
  assert.equal(labelName({ set_id: "1", openfda }), "IBUPROFEN");
  assert.equal(labelName({ set_id: "1" }), "Unnamed medicine");
});

test("formatDate handles valid and bad dates", () => {
  assert.equal(formatDate("20260131"), "2026-01-31");
  assert.equal(formatDate("soon"), null);
  assert.equal(formatDate(undefined), null);
});
