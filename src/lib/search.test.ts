import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePage, resultSummary, resultsHref, toUsName } from "./search.ts";

test("toUsName maps Indian names to US names", () => {
  assert.equal(toUsName("Paracetamol"), "acetaminophen");
  assert.equal(toUsName(" salbutamol "), "albuterol");
});

test("toUsName maps Indian brand names, with or without strength", () => {
  for (const text of ["Crocin", "Dolo", "Dolo 650", "dolo-650", "Crocin 500 mg"]) {
    assert.equal(toUsName(text), "acetaminophen");
  }
});

test("toUsName replaces only the mapped words", () => {
  assert.equal(toUsName("paracetamol caffeine"), "acetaminophen caffeine");
});

test("toUsName returns null when nothing is mapped", () => {
  assert.equal(toUsName("ibuprofen"), null);
  assert.equal(toUsName("constructor"), null);
  assert.equal(toUsName(""), null);
});

test("parsePage accepts positive whole numbers only", () => {
  assert.equal(parsePage("3"), 3);
  assert.equal(parsePage(["2", "5"]), 2);
  for (const bad of [undefined, "", "0", "-1", "1.5", "abc"]) {
    assert.equal(parsePage(bad), 1);
  }
});

test("parsePage stays inside openFDA's skip limit", () => {
  assert.equal(parsePage("999999"), 2084);
});

test("resultSummary says 1 label for a single result", () => {
  assert.equal(resultSummary(1, 1, 1, 12), "1 label");
});

test("resultSummary shows the count or range on screen", () => {
  assert.equal(resultSummary(3, 3, 1, 12), "Showing 3 labels");
  assert.equal(resultSummary(1197, 12, 1, 12), "Showing 1–12 of 1,197 labels");
  assert.equal(resultSummary(1197, 12, 2, 12), "Showing 13–24 of 1,197 labels");
  assert.equal(resultSummary(13, 1, 2, 12), "Showing 13 of 13 labels");
});

test("resultsHref keeps the query and page", () => {
  assert.equal(resultsHref("", 1), "/");
  assert.equal(resultsHref("advil cold", 1), "/?q=advil+cold");
  assert.equal(resultsHref("a&b", 3), "/?q=a%26b&page=3");
});
