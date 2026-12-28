import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { numericDemandPassages } from "../app/market-demand.ts";

const sell = JSON.parse(readFileSync(new URL("./fixtures/sell-market-demand.json", import.meta.url), "utf8"));
const claim = { amount: sell.supportedAmount, period: sell.period, measure: "spending" };

test("French DIY figures distinguish billions from millions", () => {
  const document = {
    context: "France · 2024",
    sections: [{ page: 15, text: "Outillage 1,7 Md €" }],
  };
  const sales = { amount: "€1.7 billion", period: "2024", measure: "spending" };
  assert.equal(numericDemandPassages(sales, document).length, 1);
  assert.deepEqual(numericDemandPassages({ ...sales, amount: "€1.7 million" }, document), []);
});

test("SELL console hardware admits the supported euro amount", () => {
  const passages = numericDemandPassages(claim, sell.document);
  assert.equal(passages.length, 1);
  assert.ok(passages[0].text.includes(sell.document.context));
  assert.ok(passages[0].text.includes(sell.document.sections[0].text));
  assert.equal(passages[0].page, sell.document.sections[0].page);
});

test("SELL console hardware rejects the unsupported amount against the same source", () => {
  assert.deepEqual(numericDemandPassages({ ...claim, amount: sell.unsupportedAmount }, sell.document), []);
});

test("requires the same unit and observation year", () => {
  assert.deepEqual(numericDemandPassages({ ...claim, amount: sell.supportedAmount.replace("€", "$") }, sell.document), []);
  assert.deepEqual(numericDemandPassages({ ...claim, period: "2024" }, sell.document), []);
  assert.deepEqual(numericDemandPassages({ ...claim, measure: "unitsSold" }, sell.document), []);
});

test("checks precise values without combining a year and a neighboring count", () => {
  const document = { context: "Spain", sections: [{ text: "Annual sales 2025 321 consoles." }] };
  assert.equal(numericDemandPassages({ amount: "321 consoles", period: "2025", measure: "unitsSold" }, document).length, 1);
  assert.deepEqual(numericDemandPassages({ ...claim, amount: "€321M" }, document), []);
});
