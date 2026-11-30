/**
 * Shared typed API client for the Expo app.
 * The mobile client talks directly to the Express API and authenticates
 * protected endpoints with the JWT stored by AuthContext.
 */

const API_BASE_URL = (process.env.EXPO_PUBLIC_BACKEND_API_URL ?? "").replace(/\/$/, "");

let activeCompanyId: string | null = null;

export function setApiCompanyId(companyId: string | null) {
  activeCompanyId = companyId;
}

export function getApiCompanyId(): string | null {
  return activeCompanyId;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export type EquipmentType = "DRY_VAN" | "REEFER" | "FLATBED";
export type LoadStatus =
  | "POSTED"
  | "TENDERED"
  | "ASSIGNED"
  | "DISPATCHED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "POD_RECEIVED"
  | "INVOICED"
  | "PAID"
  | "RECONCILED"
  | "CANCELLED"
  | "EXCEPTION";

export interface CarrierContact {
  _id: string;
  name: string;
  title?: string;
  phone?: string;
  email?: string;
  mobile?: string;
  isPrimary?: boolean;
  department?: string;
}

export interface CarrierEquipment {
  _id: string;
  type: string;
  unitNumber: string;
  vin?: string;
  licensePlate?: string;
  state?: string;
  year?: number;
  make?: string;
  model?: string;
  status: string;
  purchaseDate?: string;
  insuranceExpiration?: string;
  inspectionDue?: string;
}

export interface CarrierDriver {
  _id: string;
  name: string;
  cdlNumber: string;
  cdlClass?: string;
  phone?: string;
  email?: string;
  hireDate?: string;
  status: string;
  medicalExpiration?: string;
  cdlExpiration?: string;
  isOwnerOperator?: boolean;
}

export interface CarrierDocument {
  _id: string;
  name: string;
  type: string;
  uri: string;
  status: string;
  uploadedAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
  expirationDate?: string;
}

export interface Carrier {
  _id: string;
  legalName: string;
  dbaName?: string;
  dotNumber: string;
  mcNumber: string;
  overallStatus: "PASS" | "FAIL" | "NEEDS_REVIEW" | "UNKNOWN";
  authorityStatus?: string;
  safetyRating?: string;
  contact?: {
    phone?: string;
    email?: string;
    address?: {
      street?: string;
      city?: string;
      state?: string;
      zip?: string;
    };
  };
  contacts?: CarrierContact[];
  equipment?: CarrierEquipment[];
  drivers?: CarrierDriver[];
  documents?: CarrierDocument[];
  authorityGrantDate?: string;
  fmcsaMetrics?: {
    unsafeDrivingPercentile?: number;
    hosCompliancePercentile?: number;
    vehicleMaintPercentile?: number;
    crashTotal?: number;
    lastFmcsaCheck?: string;
  };
  insurancePolicies?: any[];
  fraudSignals?: {
    domainMatchVerified?: boolean;
    virtualOfficeDetected?: boolean;
  };
  createdAt?: string;
  updatedAt?: string;
}

export type CustomerType = "shipper" | "broker" | "carrier" | "other";
export type CustomerStatus = "active" | "inactive" | "prospect";

export interface Customer {
  _id: string;
  company?: string | null;
  name: string;
  type?: CustomerType | null;
  status?: CustomerStatus | null;
  industry?: string | null;
  website?: string | null;
  phone?: string | null;
  email?: string | null;
  billingAddress?: any;
  shippingAddress?: any;
  contacts?: any;
  paymentTerms?: string | null;
  creditLimit?: number | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type CommunicationType = "call" | "email" | "meeting" | "note" | "other";

export interface Contact {
  _id: string;
  customerId: string;
  name: string;
  role?: string | null;
  email?: string | null;
  phone?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Communication {
  _id: string;
  contactId: string;
  type: CommunicationType;
  summary: string;
  occurredAt?: string;
  createdAt?: string;
}

export type LeadStage = "new" | "contacted" | "qualified" | "proposal" | "negotiation" | "closed_won" | "closed_lost";
export type LeadStatus = "open" | "converted" | "closed";

export interface Lead {
  _id: string;
  company?: string | null;
  contactId?: string | null;
  stage: LeadStage;
  status: LeadStatus;
  value?: number | null;
  source?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type OpportunityStage = "prospecting" | "qualification" | "proposal" | "negotiation" | "closed_won" | "closed_lost";

export interface Opportunity {
  _id: string;
  company?: string | null;
  leadId?: string | null;
  title: string;
  stage: OpportunityStage;
  amount?: number | null;
  closeDate?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuoteLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Quote {
  _id: string;
  company?: string | null;
  customerId?: string | null;
  quoteNumber?: string | null;
  lineItems?: QuoteLineItem[];
  total?: number | null;
  status?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface RateAgreement {
  _id: string;
  company?: string | null;
  carrierId?: string | null;
  carrierName?: string | null;
  rate?: number | null;
  currency?: string | null;
  lane?: string | null;
  effectiveDate?: string | null;
  expirationDate?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

// ---------------------------------------------------------------------------
// TMS types
// ---------------------------------------------------------------------------

export type StopType = "pickup" | "delivery" | "stop";
export type StopStatus = "pending" | "arrived" | "departed" | "completed" | "skipped";

export interface Stop {
  _id: string;
  id?: string;
  load: string;
  sequence: number;
  type: StopType;
  name?: string | null;
  address?: any;
  location?: any;
  status: StopStatus;
  appointmentStart?: string | null;
  appointmentEnd?: string | null;
  arrivedAt?: string | null;
  departedAt?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type EventType = "milestone" | "exception" | "note" | "status_change" | "financial" | "dispatch" | "tender" | "stop_added";

export interface LoadEvent {
  _id: string;
  id?: string;
  load: string;
  type: EventType;
  status?: string | null;
  summary?: string | null;
  details?: any;
  occurredAt?: string | null;
  actor?: string | null;
  actorRole?: string | null;
  createdAt?: string;
}

export type TenderStatus = "tendered" | "accepted" | "rejected" | "cancelled" | "expired" | "pending" | "viewed" | "countered" | "withdrawn";

export interface Tender {
  _id: string;
  id?: string;
  load: string;
  loadNumber?: string;
  carrier: string;
  carrierName?: string | null;
  status: TenderStatus;
  rateOffered?: number | null;
  offeredRate?: number | null;
  offeredRatePerMile?: number | null;
  counterRate?: number | null;
  counterRatePerMile?: number | null;
  currency?: string | null;
  notes?: string | null;
  counterReason?: string | null;
  acceptanceNotes?: string | null;
  rejectionReason?: string | null;
  respondedAt?: string | null;
  expiresAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  sentAt?: string;
  viewedAt?: string;
}

export interface Financials {
  customerRate: number;
  carrierCost: number;
  accessorials: number;
  revenue: number;
  margin: number;
  marginPct: number;
  currency: string;
}

export interface FinancialsUpdate {
  customerRate?: number;
  carrierCost?: number;
  accessorials?: number;
  currency?: string;
  notes?: string;
}

export interface ExceptionRow {
  id: string;
  kind: "exception" | "late_pickup";
  reason: string;
  reasonLabel: string;
  loadId: string;
  loadNumber: string;
  status: string;
  summary: string;
  occurredAt: string;
  severity: "low" | "medium" | "high";
}

export interface DashboardSummary {
  totalLoads: number;
  customers: number;
  revenue: number;
  cost: number;
  margin: number;
  marginPct: number;
  loadsByStatus: { status: string; count: number }[];
  tendersByStatus: { status: string; count: number }[];
  stopsByStatus: { status: string; count: number }[];
}

export interface Load {
  _id: string;
  loadNumber: string;
  shipperName: string;
  origin: { city: string; state: string; pickupDate?: string };
  destination: { city: string; state: string; deliveryDate?: string };
  commodity: string;
  equipmentType: EquipmentType;
  targetTemperature?: number;
  declaredCargoValue: number;
  status: LoadStatus;
  assignedCarrier?: Carrier | null;
  createdAt?: string;
  updatedAt?: string;
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  token?: string | null;
  companyId?: string | null;
  idempotencyKey?: string;
  body?: unknown;
};

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError(
      "Backend URL is missing. Set EXPO_PUBLIC_BACKEND_API_URL in the Expo build environment.",
      0,
      "BACKEND_URL_MISSING"
    );
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  const companyHeader = options.companyId ?? activeCompanyId;
  if (companyHeader) headers["X-Company-Id"] = companyHeader;
  if (options.idempotencyKey) headers["X-Idempotency-Key"] = options.idempotencyKey;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError("Cannot reach the FreightBrokerCMR backend. Check your connection and try again.", 503, "BACKEND_UNREACHABLE");
  }

  const raw = await response.text();
  let payload: any = null;
  if (raw) {
    try { payload = JSON.parse(raw); }
    catch { payload = { error: raw }; }
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.error || payload?.message || `Request failed (${response.status})`,
      response.status,
      payload?.code
    );
  }
  return payload as T;
}

export const authApi = {
  login: (email: string, password: string) =>
    request<{ success: boolean; token?: string; accessToken?: string; refreshToken?: string; requiresMfa?: boolean; mfaToken?: string; sessionId?: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    }),
  verifyMfa: (mfaToken: string, code: string) =>
    request<{ success: boolean; token?: string; accessToken?: string; refreshToken?: string; user: User }>("/api/auth/mfa/verify", {
      method: "POST",
      body: { mfaToken, code },
    }),
  refresh: (refreshToken: string) =>
    request<{ success: boolean; token?: string; accessToken?: string; refreshToken?: string }>("/api/auth/refresh", {
      method: "POST",
      body: { refreshToken },
    }),
  logout: (token: string) =>
    request<{ success: boolean }>("/api/auth/logout", { method: "POST", token }),
  register: (name: string, email: string, password: string) =>
    request<{ success: boolean; token?: string; accessToken?: string; refreshToken?: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: { name, email, password },
    }),
  me: (token: string) =>
    request<{ success: boolean; user: User }>("/api/auth/me", { token }),
  sessions: (token: string) =>
    request<{ success: boolean; sessions: any[] }>("/api/auth/sessions", { token }),
  revokeSession: (sessionId: string, token: string) =>
    request<{ success: boolean }>(`/api/auth/sessions/${encodeURIComponent(sessionId)}`, { method: "DELETE", token }),
  exportData: (token: string) =>
    request<Record<string, unknown>>("/api/auth/account/export", { token }),
};

export const companiesApi = {
  list: (token: string) =>
    request<{ success: boolean; companies: { id: string; _id?: string; name: string; type: string; role: string }[] }>("/api/companies", { token }),
};

export const workflowApi = {
  updateStatus: (loadId: string, body: { status: LoadStatus; notes?: string; documentUri?: string; conditionAtDelivery?: string }, token: string, idempotencyKey?: string) =>
    request<{ success: boolean; load: Load }>(`/api/workflow/loads/${encodeURIComponent(loadId)}/status`, {
      method: "PATCH",
      body,
      token,
      idempotencyKey,
    }),
  recordPod: (loadId: string, body: { signedBy: string; documentUri?: string; conditionAtDelivery?: string; notes?: string }, token: string, idempotencyKey?: string) =>
    request<{ success: boolean; load: Load; invoice?: any; payable?: any }>(`/api/workflow/loads/${encodeURIComponent(loadId)}/pod`, {
      method: "POST",
      body,
      token,
      idempotencyKey,
    }),
  timeline: (loadId: string, token: string) =>
    request<{ success: boolean; timeline: any[] }>(`/api/workflow/loads/${encodeURIComponent(loadId)}/timeline`, { token }),
};

export const notificationsApi = {
  list: (token: string, query?: { unreadOnly?: boolean; limit?: number }) => {
    const params = new URLSearchParams();
    if (query?.unreadOnly) params.set("unreadOnly", "true");
    if (query?.limit) params.set("limit", String(query.limit));
    const qs = params.toString() ? `?${params.toString()}` : "";
    return request<{ success: boolean; notifications: any[] }>(`/api/notifications${qs}`, { token });
  },
  markRead: (id: string, token: string) =>
    request<{ success: boolean }>(`/api/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH", token }),
  markAllRead: (token: string) =>
    request<{ success: boolean }>("/api/notifications/read-all", { method: "POST", token }),
  getPreferences: (token: string) =>
    request<{ success: boolean; preferences: any }>("/api/notifications/preferences", { token }),
  updatePreferences: (body: any, token: string) =>
    request<{ success: boolean; preferences: any }>("/api/notifications/preferences", { method: "PATCH", body, token }),
};

export const loadsApi = {
  list: (status?: string, token?: string | null) => {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    return request<{ success: boolean; loads: Load[] }>(`/api/loads${query}`, { token });
  },
  create: (load: Partial<Load>, token: string) =>
    request<{ success: boolean; load: Load }>("/api/loads", { method: "POST", body: load, token }),
  get: (id: string, token: string) =>
    request<{ success: boolean; load: Load }>(`/api/loads/${encodeURIComponent(id)}`, { token }),
  assign: (id: string, carrierId: string, token: string) =>
    request<{ success: boolean; assignment?: { carrierName?: string } }>(
      `/api/loads/${encodeURIComponent(id)}/assign`,
      { method: "POST", body: { carrierId }, token }
    ),
};

export const carriersApi = {
  list: (query?: string, token?: string | null) => {
    const params = query ? `?query=${encodeURIComponent(query)}` : "";
    return request<{ success: boolean; carriers: Carrier[] }>(`/api/carriers${params}`, { token });
  },
  get: (id: string, token?: string | null) => {
    return request<{ success: boolean; carrier: Carrier }>(`/api/carriers/${encodeURIComponent(id)}`, { token });
  },
  vet: (id: string, token?: string | null) => {
    return request<{ success: boolean; evaluation: any }>(`/api/carriers/${encodeURIComponent(id)}/vet`, { token });
  },
};

// ---------------------------------------------------------------------------
// CRM — customers, contacts, leads, opportunities, quotes, rate agreements
// ---------------------------------------------------------------------------

export const crmApi = {
  // Customers
  listCustomers: (token: string | null, query?: Record<string, string | number | boolean>) => {
    const qs = query ? "?" + new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString() : "";
    return request<{ success: boolean; count: number; customers: Customer[] }>(`/api/crm/customers${qs}`, { token });
  },
  createCustomer: (body: Partial<Customer>, token: string) =>
    request<{ success: boolean; customer: Customer }>("/api/crm/customers", { method: "POST", body, token }),
  getCustomer: (id: string, token: string) =>
    request<{ success: boolean; customer: Customer }>(`/api/crm/customers/${encodeURIComponent(id)}`, { token }),
  updateCustomer: (id: string, body: Partial<Customer>, token: string) =>
    request<{ success: boolean; customer: Customer }>(`/api/crm/customers/${encodeURIComponent(id)}`, { method: "PATCH", body, token }),
  deleteCustomer: (id: string, token: string) =>
    request<{ success: boolean }>(`/api/crm/customers/${encodeURIComponent(id)}`, { method: "DELETE", token }),

  // Contacts
  listContacts: (token: string | null, query?: Record<string, string | number | boolean>) => {
    const qs = query ? "?" + new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString() : "";
    return request<{ success: boolean; count: number; contacts: Contact[] }>(`/api/crm/contacts${qs}`, { token });
  },
  createContact: (body: Partial<Contact>, token: string) =>
    request<{ success: boolean; contact: Contact }>("/api/crm/contacts", { method: "POST", body, token }),
  getContact: (id: string, token: string) =>
    request<{ success: boolean; contact: Contact }>(`/api/crm/contacts/${encodeURIComponent(id)}`, { token }),
  updateContact: (id: string, body: Partial<Contact>, token: string) =>
    request<{ success: boolean; contact: Contact }>(`/api/crm/contacts/${encodeURIComponent(id)}`, { method: "PATCH", body, token }),
  deleteContact: (id: string, token: string) =>
    request<{ success: boolean }>(`/api/crm/contacts/${encodeURIComponent(id)}`, { method: "DELETE", token }),
  addCommunication: (contactId: string, body: { type: CommunicationType; summary: string; occurredAt?: string }, token: string) =>
    request<{ success: boolean; communication: Communication }>(`/api/crm/contacts/${encodeURIComponent(contactId)}/communications`, { method: "POST", body, token }),

  // Leads
  listLeads: (token: string | null, query?: Record<string, string | number | boolean>) => {
    const qs = query ? "?" + new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString() : "";
    return request<{ success: boolean; count: number; leads: Lead[] }>(`/api/crm/leads${qs}`, { token });
  },
  createLead: (body: Partial<Lead>, token: string) =>
    request<{ success: boolean; lead: Lead }>("/api/crm/leads", { method: "POST", body, token }),
  getLead: (id: string, token: string) =>
    request<{ success: boolean; lead: Lead }>(`/api/crm/leads/${encodeURIComponent(id)}`, { token }),
  updateLead: (id: string, body: Partial<Lead>, token: string) =>
    request<{ success: boolean; lead: Lead }>(`/api/crm/leads/${encodeURIComponent(id)}`, { method: "PATCH", body, token }),
  addLeadActivity: (leadId: string, body: { summary: string; details?: any }, token: string) =>
    request<{ success: boolean }>(`/api/crm/leads/${encodeURIComponent(leadId)}/activities`, { method: "POST", body, token }),

  // Opportunities
  listOpportunities: (token: string | null, query?: Record<string, string | number | boolean>) => {
    const qs = query ? "?" + new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString() : "";
    return request<{ success: boolean; count: number; opportunities: Opportunity[] }>(`/api/crm/opportunities${qs}`, { token });
  },
  createOpportunity: (body: Partial<Opportunity>, token: string) =>
    request<{ success: boolean; opportunity: Opportunity }>("/api/crm/opportunities", { method: "POST", body, token }),
  getOpportunity: (id: string, token: string) =>
    request<{ success: boolean; opportunity: Opportunity }>(`/api/crm/opportunities/${encodeURIComponent(id)}`, { token }),
  updateOpportunity: (id: string, body: Partial<Opportunity>, token: string) =>
    request<{ success: boolean; opportunity: Opportunity }>(`/api/crm/opportunities/${encodeURIComponent(id)}`, { method: "PATCH", body, token }),
  addOpportunityActivity: (opportunityId: string, body: { summary: string; details?: any }, token: string) =>
    request<{ success: boolean }>(`/api/crm/opportunities/${encodeURIComponent(opportunityId)}/activities`, { method: "POST", body, token }),

  // Quotes
  listQuotes: (token: string | null, query?: Record<string, string | number | boolean>) => {
    const qs = query ? "?" + new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString() : "";
    return request<{ success: boolean; count: number; quotes: Quote[] }>(`/api/crm/quotes${qs}`, { token });
  },
  createQuote: (body: Partial<Quote>, token: string) =>
    request<{ success: boolean; quote: Quote }>("/api/crm/quotes", { method: "POST", body, token }),
  getQuote: (id: string, token: string) =>
    request<{ success: boolean; quote: Quote }>(`/api/crm/quotes/${encodeURIComponent(id)}`, { token }),
  updateQuote: (id: string, body: Partial<Quote>, token: string) =>
    request<{ success: boolean; quote: Quote }>(`/api/crm/quotes/${encodeURIComponent(id)}`, { method: "PATCH", body, token }),

  // Rate agreements
  listRateAgreements: (token: string | null, query?: Record<string, string | number | boolean>) => {
    const qs = query ? "?" + new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString() : "";
    return request<{ success: boolean; count: number; rateAgreements: RateAgreement[] }>(`/api/crm/rate-agreements${qs}`, { token });
  },
  createRateAgreement: (body: Partial<RateAgreement>, token: string) =>
    request<{ success: boolean; rateAgreement: RateAgreement }>("/api/crm/rate-agreements", { method: "POST", body, token }),
  getRateAgreement: (id: string, token: string) =>
    request<{ success: boolean; rateAgreement: RateAgreement }>(`/api/crm/rate-agreements/${encodeURIComponent(id)}`, { token }),
  updateRateAgreement: (id: string, body: Partial<RateAgreement>, token: string) =>
    request<{ success: boolean; rateAgreement: RateAgreement }>(`/api/crm/rate-agreements/${encodeURIComponent(id)}`, { method: "PATCH", body, token }),
};

// ---------------------------------------------------------------------------
// TMS — stops, events, tenders, financials, exceptions, dashboard
// ---------------------------------------------------------------------------

export const tmsApi = {
  // Stops
  listStops: (loadId: string, token: string) =>
    request<{ success: boolean; count: number; stops: Stop[] }>(`/api/tms/loads/${encodeURIComponent(loadId)}/stops`, { token }),
  createStop: (loadId: string, body: { sequence: number; type: StopType; name?: string; address?: any; appointmentStart?: string; appointmentEnd?: string; notes?: string }, token: string) =>
    request<{ success: boolean; stop: Stop }>(`/api/tms/loads/${encodeURIComponent(loadId)}/stops`, { method: "POST", body, token }),
  updateStop: (stopId: string, body: Partial<Stop>, token: string) =>
    request<{ success: boolean; stop: Stop }>(`/api/tms/stops/${encodeURIComponent(stopId)}`, { method: "PATCH", body, token }),
  setStopStatus: (stopId: string, body: { status: StopStatus; notes?: string }, token: string) =>
    request<{ success: boolean; stop: Stop; loadStatus: string }>(`/api/tms/stops/${encodeURIComponent(stopId)}/status`, { method: "POST", body, token }),
  deleteStop: (stopId: string, token: string) =>
    request<{ success: boolean }>(`/api/tms/stops/${encodeURIComponent(stopId)}`, { method: "DELETE", token }),

  // Events / activity
  listEvents: (loadId: string, token: string, query?: Record<string, string | number | boolean>) => {
    const qs = query ? "?" + new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString() : "";
    return request<{ success: boolean; count: number; events: LoadEvent[] }>(`/api/tms/loads/${encodeURIComponent(loadId)}/events${qs}`, { token });
  },
  createEvent: (loadId: string, body: { type: EventType; status?: string; summary?: string; details?: any; occurredAt?: string }, token: string) =>
    request<{ success: boolean; event: LoadEvent }>(`/api/tms/loads/${encodeURIComponent(loadId)}/events`, { method: "POST", body, token }),
  updateLoadStatus: (loadId: string, body: { status: LoadStatus; reason?: string }, token: string) =>
    request<{ success: boolean; load: { _id: string; status: LoadStatus } }>(`/api/tms/loads/${encodeURIComponent(loadId)}/status`, { method: "PATCH", body, token }),
  listActivity: (token: string, query?: Record<string, string | number | boolean>) => {
    const qs = query ? "?" + new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString() : "";
    return request<{ success: boolean; count: number; events: LoadEvent[] }>(`/api/tms/activity${qs}`, { token });
  },

  // Tenders
  listTenders: (loadId: string, token: string) =>
    request<{ success: boolean; count: number; tenders: Tender[] }>(`/api/tms/loads/${encodeURIComponent(loadId)}/tenders`, { token }),
  createTender: (loadId: string, body: { carrierId: string; rateOffered?: number; currency?: string; notes?: string; expiresAt?: string }, token: string) =>
    request<{ success: boolean; tender: Tender }>(`/api/tms/loads/${encodeURIComponent(loadId)}/tenders`, { method: "POST", body, token }),
  updateTenderStatus: (tenderId: string, body: { status: TenderStatus }, token: string) =>
    request<{ success: boolean; tender: Tender }>(`/api/tms/tenders/${encodeURIComponent(tenderId)}`, { method: "PATCH", body, token }),

  // Financials
  getFinancials: (loadId: string, token: string) =>
    request<{ success: boolean; load: { id: string; loadNumber: string; status: string }; financials: Financials }>(`/api/tms/loads/${encodeURIComponent(loadId)}/financials`, { token }),
  updateFinancials: (loadId: string, body: FinancialsUpdate, token: string) =>
    request<{ success: boolean; financials: Financials }>(`/api/tms/loads/${encodeURIComponent(loadId)}/financials`, { method: "PUT", body, token }),

  // Exceptions
  listExceptions: (token: string | null, query?: Record<string, string | number | boolean>) => {
    const qs = query ? "?" + new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString() : "";
    return request<{ success: boolean; count: number; exceptions: ExceptionRow[] }>(`/api/tms/exceptions${qs}`, { token });
  },

  // Dashboard
  dashboard: (token: string | null) =>
    request<{ success: boolean; summary: DashboardSummary }>("/api/tms/dashboard", { token }),
};
