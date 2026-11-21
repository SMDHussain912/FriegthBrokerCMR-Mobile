const STOP_TRANSITIONS = {
  pending: ["arrived", "skipped"],
  arrived: ["departed", "skipped"],
  departed: ["completed"],
  completed: [],
  skipped: [],
};

const LOAD_STATUSES = ["POSTED", "ASSIGNED", "IN_TRANSIT", "DELIVERED", "CANCELLED"];

const TENDER_RESPONSES = ["accepted", "rejected", "cancelled", "expired"];

const LEAD_STAGES = [
  "new",
  "contacted",
  "qualified",
  "proposal",
  "negotiation",
  "closed_won",
  "closed_lost",
];

const OPPORTUNITY_STAGES = [
  "prospecting",
  "qualification",
  "proposal",
  "negotiation",
  "closed_won",
  "closed_lost",
];

function validStopTransition(from, to) {
  const allowed = STOP_TRANSITIONS[from] || [];
  return allowed.includes(to);
}

function loadStatusColor(status) {
  switch (String(status || "").toUpperCase()) {
    case "POSTED":
      return { tone: "info", label: "Posted" };
    case "ASSIGNED":
      return { tone: "warning", label: "Assigned" };
    case "IN_TRANSIT":
      return { tone: "info", label: "In Transit" };
    case "DELIVERED":
      return { tone: "success", label: "Delivered" };
    case "CANCELLED":
      return { tone: "danger", label: "Cancelled" };
    default:
      return { tone: "muted", label: String(status || "Unknown") };
  }
}

function computeMargin(customerRate, carrierCost, accessorials = 0) {
  const rate = Number(customerRate || 0);
  const cost = Number(carrierCost || 0);
  const acc = Number(accessorials || 0);
  const revenue = rate + acc;
  const margin = revenue - cost;
  const marginPct = revenue > 0 ? Number(((margin / revenue) * 100).toFixed(2)) : 0;
  return { customerRate: rate, carrierCost: cost, accessorials: acc, revenue, margin, marginPct };
}

function marginTone(margin) {
  const m = Number(margin || 0);
  if (m > 0) return { tone: "success", label: "Profitable" };
  if (m === 0) return { tone: "muted", label: "Break-even" };
  return { tone: "danger", label: "Loss" };
}

function lineTotal(quantity, unitPrice) {
  return Number((Number(quantity || 0) * Number(unitPrice || 0)).toFixed(2));
}

function quoteTotals(lineItems = []) {
  const items = lineItems.map((item) => ({
    ...item,
    lineTotal: lineTotal(item.quantity, item.unitPrice),
  }));
  const total = Number(items.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0).toFixed(2));
  return { items, total };
}

function tenderStatusLabel(status) {
  const labels = {
    tendered: "Offered",
    accepted: "Accepted",
    rejected: "Rejected",
    cancelled: "Cancelled",
    expired: "Expired",
  };
  const mapped = labels[String(status || "").toLowerCase()];
  if (mapped) return mapped;
  const fallback = String(status || "Unknown");
  return fallback.charAt(0).toUpperCase() + fallback.slice(1);
}

function sortStops(stops = []) {
  return [...stops].sort((a, b) => Number(a.sequence || 0) - Number(b.sequence || 0));
}

function summarizeByStatus(loads = []) {
  const map = {};
  for (const load of loads) {
    const key = String(load.status || "UNKNOWN");
    map[key] = (map[key] || 0) + 1;
  }
  return Object.entries(map).map(([status, count]) => ({ status, count }));
}

function formatMoney(amount, currency = "USD") {
  const value = Number(amount || 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: String(currency || "USD"),
  }).format(value);
}

module.exports = {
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
};
