const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  STOP_TRANSITIONS,
  LOAD_STATUSES,
  TENDER_RESPONSES,
  LEAD_STAGES,
  OPPORTUNITY_STAGES,
  validStopTransition,
  loadStatusColor,
  computeMargin,
  marginTone,
  lineTotal,
  quoteTotals,
  tenderStatusLabel,
  sortStops,
  summarizeByStatus,
  formatMoney,
} = require("../lib/crmTmsLogic");

describe("stop transitions", () => {
  it("defines the expected transition map", () => {
    assert.deepEqual(STOP_TRANSITIONS.pending, ["arrived", "skipped"]);
    assert.deepEqual(STOP_TRANSITIONS.completed, []);
    assert.deepEqual(STOP_TRANSITIONS.skipped, []);
  });

  it("validates allowed and disallowed stop transitions", () => {
    assert.equal(validStopTransition("pending", "arrived"), true);
    assert.equal(validStopTransition("arrived", "departed"), true);
    assert.equal(validStopTransition("departed", "completed"), true);
    assert.equal(validStopTransition("pending", "departed"), false);
    assert.equal(validStopTransition("completed", "arrived"), false);
    assert.equal(validStopTransition("unknown", "arrived"), false);
  });

  it("lists load statuses and tender responses", () => {
    assert.equal(LOAD_STATUSES.includes("ASSIGNED"), true);
    assert.equal(LOAD_STATUSES.includes("DELIVERED"), true);
    assert.equal(TENDER_RESPONSES.includes("accepted"), true);
    assert.equal(TENDER_RESPONSES.includes("rejected"), true);
  });
});

describe("margin math", () => {
  it("computes revenue, margin and margin pct", () => {
    const m = computeMargin(2500, 1800, 100);
    assert.equal(m.customerRate, 2500);
    assert.equal(m.carrierCost, 1800);
    assert.equal(m.accessorials, 100);
    assert.equal(m.revenue, 2600);
    assert.equal(m.margin, 800);
    assert.equal(m.marginPct, 30.77);
  });

  it("defaults missing values to zero", () => {
    const m = computeMargin();
    assert.equal(m.revenue, 0);
    assert.equal(m.margin, 0);
    assert.equal(m.marginPct, 0);
  });

  it("classifies margin tone", () => {
    assert.equal(marginTone(800).tone, "success");
    assert.equal(marginTone(0).tone, "muted");
    assert.equal(marginTone(-200).tone, "danger");
  });
});

describe("quote totals", () => {
  it("computes line totals and grand total", () => {
    const { items, total } = quoteTotals([
      { description: "Linehaul", quantity: 1, unitPrice: 2000 },
      { description: "Fuel surcharge", quantity: 1, unitPrice: 150 },
    ]);
    assert.equal(items[0].lineTotal, 2000);
    assert.equal(items[1].lineTotal, 150);
    assert.equal(total, 2150);
  });

  it("handles empty line items", () => {
    const { total } = quoteTotals();
    assert.equal(total, 0);
  });

  it("computes line total", () => {
    assert.equal(lineTotal(3, 400), 1200);
    assert.equal(lineTotal(0, 100), 0);
  });
});

describe("status labels and tones", () => {
  it("maps tender status to label", () => {
    assert.equal(tenderStatusLabel("accepted"), "Accepted");
    assert.equal(tenderStatusLabel("rejected"), "Rejected");
    assert.equal(tenderStatusLabel("unknown"), "Unknown");
  });

  it("maps load status to color tone", () => {
    assert.equal(loadStatusColor("DELIVERED").tone, "success");
    assert.equal(loadStatusColor("CANCELLED").tone, "danger");
    assert.equal(loadStatusColor("ASSIGNED").tone, "warning");
    assert.equal(loadStatusColor(undefined).tone, "muted");
  });
});

describe("lists and formatting", () => {
  it("sorts stops by sequence", () => {
    const stops = [
      { _id: "b", sequence: 2 },
      { _id: "a", sequence: 1 },
      { _id: "c", sequence: 3 },
    ];
    const sorted = sortStops(stops);
    assert.equal(sorted[0]._id, "a");
    assert.equal(sorted[1]._id, "b");
    assert.equal(sorted[2]._id, "c");
  });

  it("summarizes loads by status", () => {
    const loads = [
      { status: "POSTED" },
      { status: "POSTED" },
      { status: "ASSIGNED" },
    ];
    const summary = summarizeByStatus(loads);
    const posted = summary.find((s) => s.status === "POSTED");
    const assigned = summary.find((s) => s.status === "ASSIGNED");
    assert.equal(posted.count, 2);
    assert.equal(assigned.count, 1);
  });

  it("formats money", () => {
    assert.equal(formatMoney(1234.5, "USD"), "$1,234.50");
    assert.equal(formatMoney(0, "USD"), "$0.00");
  });
});
