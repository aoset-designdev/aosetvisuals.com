/* ==========================================================================
   AOSET Visuals · Finance Dashboard
   TypeScript logic for the page. Types first, then helpers, then behavior.
   ========================================================================== */

/* ---------- Data models ---------- */

type InvoiceStatus = "draft" | "sent" | "partial" | "paid" | "void";

type PaymentMethod = "card" | "paypal" | "zelle" | "cash" | "check" | "transfer" | "other";

/** One received payment. Dates are local calendar dates (YYYY-MM-DD). */
interface Payment {
  id: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  note: string;
}

interface Brand {
  businessName: string;
  tagline: string;
  logo: string;
  address: string[];
  email: string;
  phone: string;
  website: string;
  taxId: string;
  accent: string;
  currency: string;
  locale: string;
  numberPrefix: string;
  numberPadding: number;
  paymentInstructions: string;
  terms: string;
  footer: string;
  /** Deposit percentage that new invoices start with (0-100). */
  defaultDepositRate: number;
}

interface FixedExpense {
  label: string;
  amount: number;
}

interface Project {
  name: string;
  fee: number;
  expenses: number;
  hours: number;
  /** Catalog service id, "custom", or empty. */
  serviceId?: string;
  /** Name used when serviceId is "custom". */
  customName?: string;
  /** Taxable flag used when serviceId is "custom". Catalog services use their own flag. */
  taxable?: boolean;
}

/** One service from the catalog in Settings → Services. */
interface Service {
  id: string;
  name: string;
  taxable: boolean;
  unit?: string;
}

interface ServiceCatalog {
  version: number;
  services: Service[];
}

interface LineItem {
  desc: string;
  qty: number;
  rate: number;
  /** Whether this service is taxable under the state rules. Stored per line, so old invoices keep their treatment. */
  taxable?: boolean;
  /** Catalog service id, "custom", or empty for lines written by hand. */
  serviceId?: string;
}

interface Client {
  name: string;
  email: string;
  address: string;
}

interface Invoice {
  number: string;
  status: InvoiceStatus;
  issued: string;
  due: string;
  client: Client;
  items: LineItem[];
  taxRate: number;
  notes: string;
  createdAt: string;
  /** Percent of the total paid up front. Older invoices may not have it. */
  depositRate?: number;
  /** Stripe Payment Link created for this invoice's amount. */
  stripeLink?: string;
  /** Payment settings snapshot taken when the invoice was created. */
  payment?: PaymentSettings;
  /** Payments received. The paid status is calculated from these, never typed by hand. */
  payments?: Payment[];
  /** Brand snapshot taken when the invoice was created. Older invoices may not have one. */
  brand?: Brand;
}

/** The working copy of the invoice form before it is saved. */
interface Draft {
  client: Client;
  issued: string;
  due: string;
  taxRate: number;
  depositRate: number;
  stripeLink: string;
  items: LineItem[];
  notes: string;
}

interface Pricing {
  income: number;
  /** Hours you can bill per month. Used to spread fixed costs into an overhead rate per hour. */
  billableHours: number;
  fixed: FixedExpense[];
  projects: Project[];
}

/** The whole saved document: what gets stored and exported as JSON. */
interface AppData {
  schema: string;
  version: number;
  numbering: { next: number };
  brand: Brand;
  payment: PaymentSettings;
  services: ServiceCatalog;
  sync: SyncSettings;
  tax: TaxSettings;
  pricing: Pricing;
  invoices: Invoice[];
  exportedAt?: string;
}

/** Which ways of paying are shown on the invoice, and the account details for each. */
interface PaymentSettings {
  stripeEnabled: boolean;
  paypalEnabled: boolean;
  paypalUser: string;
  zelleEnabled: boolean;
  zelleContact: string;
}

/** Offline and sync options. Sync itself is not active yet; these values are only stored for now. */
interface SyncSettings {
  reserveNumberBlocks: boolean;
  blockSize: number;
}

/** Informational tax settings. Estimates only, not tax advice. */
interface TaxSettings {
  /** State used for the tax summary. Florida by default. */
  state: string;
  /** Local combined sales tax rate used for the exposure estimate (Miami-Dade: 7%). */
  salesTaxRate: number;
  /** Percent of billed revenue to set aside for taxes. */
  taxReservePercent: number;
}

interface Totals {
  sub: number;
  tax: number;
  total: number;
  deposit: number;
  balance: number;
}

/* ---------- Constants ---------- */

// Storage key and schema are unchanged, so previously exported JSON still imports.
const KEY = "freelance-studio:v1";
const SCHEMA = "freelance-studio";

const DEFAULT_BRAND: Brand = {
  businessName: "AOSET Visuals",
  tagline: "Aesthetic & digital creative services",
  logo: "",
  address: ["Miami, FL"],
  email: "",
  phone: "",
  website: "",
  taxId: "",
  accent: "#348eba",
  currency: "USD",
  locale: "en-US",
  numberPrefix: "INV-",
  numberPadding: 4,
  paymentInstructions: "Payable by bank transfer or check. Please reference the invoice number.",
  terms: "Payment due within 30 days. Late balances may incur a 1.5% monthly fee.",
  footer: "Thank you for your business.",
  defaultDepositRate: 50,
};

const DEFAULT_PAYMENT: PaymentSettings = {
  stripeEnabled: true,
  paypalEnabled: true,
  paypalUser: "",
  zelleEnabled: true,
  zelleContact: "",
};

const DEFAULT_SYNC: SyncSettings = { reserveNumberBlocks: false, blockSize: 10 };
const DEFAULT_TAX: TaxSettings = { state: "Florida", salesTaxRate: 7, taxReservePercent: 0 };

// Starter catalog. Edit it in Settings → Services. Printing is marked taxable as a starting point; confirm with your accountant.
const DEFAULT_SERVICES: ServiceCatalog = {
  version: 1,
  services: [
    { id: "brand-identity", name: "Brand identity", taxable: false, unit: "project" },
    { id: "logo-design", name: "Logo design", taxable: false, unit: "project" },
    { id: "graphic-design", name: "Graphic design", taxable: false, unit: "project" },
    { id: "web-development", name: "Web development", taxable: false, unit: "project" },
    { id: "social-media-visuals", name: "Social media visuals", taxable: false, unit: "project" },
    { id: "interior-previews", name: "AI/AR interior previews", taxable: false, unit: "project" },
    { id: "printing", name: "Printing", taxable: true, unit: "job" },
  ],
};
const SERVICE_ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const INPUT_CLS = "w-full min-w-0 rounded-[10px] border border-border bg-surface px-3 py-2.5 text-base text-text";

/* ---------- DOM helpers ---------- */

// Typed lookup: the caller states the element type it expects, e.g. $<HTMLInputElement>("income").
function $<T extends HTMLElement = HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

/* ---------- Pure helpers ---------- */

function esc(s: unknown): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as Record<string, string>)[c]
  );
}

function num(v: unknown): number {
  const n = parseFloat(String(v));
  return Number.isFinite(n) ? n : 0;
}

// Local date, not UTC: toISOString() returns tomorrow's date in US evenings.
function today(): string {
  const d = new Date();
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function addDays(dateISO: string, days: number): string {
  const x = new Date(dateISO + "T12:00:00");
  x.setDate(x.getDate() + days);
  return x.toISOString().slice(0, 10);
}

function clone<T>(o: T): T {
  return JSON.parse(JSON.stringify(o)) as T;
}

// Sums one numeric field across an array of objects.
function sum<T extends object>(arr: T[], field: keyof T): number {
  return arr.reduce((s, x) => s + num(x[field]), 0);
}

function pct(n: number): string {
  return Number.isFinite(n) ? (n * 100).toFixed(1) + "%" : "—";
}

function money(n: number, b: Brand = db.brand): string {
  try {
    return new Intl.NumberFormat(b.locale || "en-US", { style: "currency", currency: b.currency || "USD" }).format(n);
  } catch {
    return "$" + n.toFixed(2);
  }
}

function fmtDate(d: string): string {
  if (!d) return "";
  try {
    return new Date(d + "T12:00:00").toLocaleDateString(db.brand.locale || "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return d;
  }
}

// Brand values reach inline CSS and <img src>, so only safe forms are accepted.
function safeColor(c: string): string {
  return /^#[0-9a-f]{3,8}$/i.test(String(c || "")) ? c : "#2f5d50";
}

function safeLogo(s: string): string {
  return /^data:image\/(png|jpe?g|svg\+xml|webp);base64,/i.test(String(s || "")) ? s : "";
}

function itemTotal(it: LineItem): number {
  return num(it.qty) * num(it.rate);
}

// Rounds to cents so the deposit and balance always add up to the total
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function totalsOf(inv: { items: LineItem[]; taxRate: number; depositRate?: number }): Totals {
  const sub = inv.items.reduce((s, it) => s + itemTotal(it), 0);
  const tax = round2((sub * num(inv.taxRate)) / 100);
  const total = round2(sub + tax);
  const deposit = round2((total * num(inv.depositRate)) / 100);
  return { sub, tax, total, deposit, balance: round2(total - deposit) };
}

function formatNumber(n: number): string {
  return (db.brand.numberPrefix ?? "INV-") + String(n).padStart(db.brand.numberPadding || 4, "0");
}

// Reads or writes a value by dotted path, e.g. "pricing.projects.0.fee".
function setPath(obj: Record<string, any>, path: string, val: unknown): void {
  const keys = path.split(".");
  let o: Record<string, any> = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    o[keys[i]] ??= {};
    o = o[keys[i]];
  }
  o[keys[keys.length - 1]] = val;
}

function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<any>((o, k) => o?.[k], obj);
}

/* ---------- Validation ---------- */

type FieldKind = "text" | "number" | "email" | "date";
type FormControl = HTMLInputElement | HTMLTextAreaElement;

interface FieldRule {
  kind: FieldKind;
  label: string;
  required?: boolean;
  min?: number;
  max?: number;
  greaterThan?: number;
  pattern?: RegExp;
  patternMessage?: string;
}

const ERROR_CLASS = "!border-[#b3412e]"; // "!" makes it win over the normal border color

// Rules keyed by each field's data-path. Indexed paths such as items.0.qty are matched by pattern.
function ruleFor(path: string): FieldRule | null {
  const patterns: [RegExp, FieldRule][] = [
    [/^pricing\.income$/, { kind: "number", label: "Target income", min: 0 }],
    [/^pricing\.fixed\.\d+\.label$/, { kind: "text", label: "Expense name" }],
    [/^pricing\.fixed\.\d+\.amount$/, { kind: "number", label: "Monthly amount", min: 0 }],
    [/^pricing\.projects\.\d+\.name$/, { kind: "text", label: "Project name" }],
    [/^pricing\.projects\.\d+\.(fee|expenses)$/, { kind: "number", label: "Amount", min: 0 }],
    [/^pricing\.projects\.\d+\.hours$/, { kind: "number", label: "Hours", min: 0 }],
    [/^draft\.client\.name$/, { kind: "text", label: "Client name", required: true }],
    [/^draft\.client\.email$/, { kind: "email", label: "Client email" }],
    [/^draft\.issued$/, { kind: "date", label: "Invoice date", required: true }],
    [/^draft\.due$/, { kind: "date", label: "Due date", required: true }],
    [/^draft\.taxRate$/, { kind: "number", label: "Tax rate", min: 0, max: 100 }],
    [/^payment\.paypalUser$/, { kind: "text", label: "PayPal.me username", pattern: /^[A-Za-z0-9]{1,50}$/, patternMessage: "Letters and numbers only (no paypal.me/ prefix)" }],
    [/^payment\.zelleContact$/, { kind: "text", label: "Zelle contact", pattern: /^([^\s@]+@[^\s@]+\.[^\s@]+|\+?[0-9 ()-]{10,20})$/, patternMessage: "Enter an email or a phone number" }],
    [/^draft\.stripeLink$/, { kind: "text", label: "Stripe payment link", pattern: /^https:\/\/([a-z0-9-]+\.)*stripe\.com\/\S+$/i, patternMessage: "Paste a Stripe payment link (https://buy.stripe.com/...)" }],
    [/^tax\.salesTaxRate$/, { kind: "number", label: "Sales tax rate", min: 0, max: 100 }],
    [/^tax\.taxReservePercent$/, { kind: "number", label: "Tax reserve", min: 0, max: 100 }],
    [/^sync\.blockSize$/, { kind: "number", label: "Block size", min: 1, max: 50 }],
    [/^brand\.defaultDepositRate$/, { kind: "number", label: "Default upfront deposit", min: 0, max: 100 }],
    [/^pricing\.billableHours$/, { kind: "number", label: "Billable hours per month", greaterThan: 0 }],
    [/^pricing\.projects\.\d+\.customName$/, { kind: "text", label: "Custom service name" }],
    [/^pay\.date$/, { kind: "date", label: "Payment date", required: true }],
    [/^pay\.amount$/, { kind: "number", label: "Payment amount", greaterThan: 0 }],
    [/^pay\.note$/, { kind: "text", label: "Payment note" }],
    [/^draft\.depositRate$/, { kind: "number", label: "Upfront deposit", min: 0, max: 100 }],
    [/^draft\.items\.\d+\.desc$/, { kind: "text", label: "Description" }],
    [/^draft\.items\.\d+\.qty$/, { kind: "number", label: "Quantity", greaterThan: 0 }],
    [/^draft\.items\.\d+\.rate$/, { kind: "number", label: "Rate", min: 0 }],
  ];
  const hit = patterns.find(([re]) => re.test(path));
  return hit ? hit[1] : null;
}

// Returns an error message, or "" when the value is acceptable.
function validateValue(rule: FieldRule, el: FormControl): string {
  // Browsers flag text typed into a number input as "bad input"
  if (el instanceof HTMLInputElement && el.validity.badInput) return "Enter a valid number";

  const value = el.value.trim();
  if (value === "") {
    if (rule.required) return "Required";
    if (rule.greaterThan !== undefined) return `Must be greater than ${rule.greaterThan}`;
    return "";
  }
  if (rule.pattern && !rule.pattern.test(value)) return rule.patternMessage ?? "Invalid format";

  switch (rule.kind) {
    case "number": {
      if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(value)) return "Enter a number";
      const n = Number(value);
      if (rule.min !== undefined && n < rule.min) return `Must be at least ${rule.min}`;
      if (rule.max !== undefined && n > rule.max) return `Must be at most ${rule.max}`;
      if (rule.greaterThan !== undefined && n <= rule.greaterThan) return `Must be greater than ${rule.greaterThan}`;
      return "";
    }
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email address";
    case "date":
      return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value + "T12:00:00"))
        ? ""
        : "Enter a valid date";
    case "text":
      return value.length > 200 ? "Maximum 200 characters" : "";
  }
}

function setFieldState(el: FormControl, message: string): void {
  el.classList.toggle(ERROR_CLASS, message !== "");
  el.setAttribute("aria-invalid", String(message !== ""));
  el.title = message;

  // Show the message under the field when the field sits in a label (grid cells have no room for it)
  const label = el.closest("label");
  if (!label) return;
  const note = label.querySelector<HTMLElement>("[data-field-error]");
  if (message === "") {
    note?.remove();
    return;
  }
  const target = note ?? document.createElement("span");
  if (!note) {
    target.dataset.fieldError = "";
    target.className = "text-[.75rem] text-[#b3412e]";
    label.appendChild(target);
  }
  target.textContent = message;
}

function showStatus(message: string): void {
  $("formStatus").textContent = message;
}

function fieldName(el: FormControl): string {
  return el.getAttribute("aria-label") || el.closest("label")?.firstChild?.textContent?.trim() || "Field";
}

// Checks one field, updates its red border, and returns its error message.
function checkField(el: FormControl): string {
  // Rules use full keys such as "draft.client.email"; inputs store "client.email" under their root
  const root = el.dataset.root;
  const prefix = root === "draft" ? "draft." : root === "pay" ? "pay." : "";
  const path = prefix + (el.dataset.path ?? "");
  const rule = ruleFor(path);
  if (!rule) return "";

  // Line items without a description are ignored on save, so their other fields are not checked
  const item = path.match(/^draft\.items\.(\d+)\./);
  if (item && !draft.items[Number(item[1])]?.desc.trim()) {
    setFieldState(el, "");
    return "";
  }

  let message = validateValue(rule, el);
  // A payment cannot exceed the balance still due on its invoice
  if (!message && path === "pay.amount" && payInvoice !== null && num(el.value) > balanceOf(db.invoices[payInvoice]) + 0.001) {
    message = "Exceeds the balance due";
  }
  // The due date must not be earlier than the invoice date
  if (!message && path === "draft.due" && el.value < draft.issued) {
    message = "Can't be before the invoice date";
  }
  setFieldState(el, message);
  return message;
}

// Checks the whole invoice form before saving. Returns every error found.
function validateDraftForm(): string[] {
  const errors: string[] = [];
  document.querySelectorAll<FormControl>("[data-root='draft'][data-path]").forEach((el) => {
    const message = checkField(el);
    if (message) errors.push(`${fieldName(el)}: ${message}`);
  });
  return errors;
}

function clearAllErrors(): void {
  document.querySelectorAll<FormControl>("[aria-invalid='true']").forEach((el) => setFieldState(el, ""));
  showStatus("");
}

/* ---------- Toast ---------- */

let toastTimer: number | undefined;

function toast(msg: string): void {
  const t = $("toast");
  t.textContent = msg;
  t.classList.remove("opacity-0");
  t.classList.add("opacity-100");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    t.classList.add("opacity-0");
    t.classList.remove("opacity-100");
  }, 2600);
}

/* ---------- State and persistence ---------- */

function seed(): AppData {
  return {
    schema: SCHEMA,
    version: 1,
    numbering: { next: 1 },
    brand: clone(DEFAULT_BRAND),
    payment: clone(DEFAULT_PAYMENT),
    services: clone(DEFAULT_SERVICES),
    sync: clone(DEFAULT_SYNC),
    tax: clone(DEFAULT_TAX),
    pricing: {
      income: 5000,
      billableHours: 120,
      fixed: [
        { label: "Rent", amount: 1800 },
        { label: "Software subscriptions", amount: 120 },
        { label: "Insurance & phone", amount: 180 },
      ],
      projects: [
        { name: "Brand identity", fee: 3500, expenses: 150, hours: 30 },
        { name: "Website build", fee: 4200, expenses: 80, hours: 48 },
        { name: "Social media kit", fee: 900, expenses: 0, hours: 8 },
      ],
    },
    invoices: [],
  };
}

function blankDraft(): Draft {
  return {
    client: { name: "", email: "", address: "" },
    issued: today(),
    due: addDays(today(), 30),
    taxRate: 0,
    depositRate: db.brand.defaultDepositRate ?? 0,
    stripeLink: "",
    items: [{ desc: "", qty: 1, rate: 0, taxable: false }],
    notes: "",
  };
}

// Type guard: checks the shape of parsed JSON before it is trusted.
function isAppData(d: unknown): d is AppData {
  const o = d as Partial<AppData> | null;
  return !!(o && o.schema === SCHEMA && Array.isArray(o.invoices) && o.pricing && o.numbering && o.brand);
}

function load(): AppData | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return isAppData(raw) ? raw : null;
  } catch {
    return null;
  }
}

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* storage full or disabled */
  }
}

let db: AppData = load() ?? seed();
db.brand = { ...clone(DEFAULT_BRAND), ...db.brand };
db.payment = { ...clone(DEFAULT_PAYMENT), ...(db.payment ?? {}) };
db.sync = { ...clone(DEFAULT_SYNC), ...(db.sync ?? {}) };
db.tax = { ...clone(DEFAULT_TAX), ...(db.tax ?? {}) };
let draft: Draft = blankDraft();
let viewIndex: number | null = null;

/* ---------- Shared class strings (Tailwind utilities) ---------- */

const CLS = {
  row: "mb-2 grid grid-cols-[minmax(0,1fr)_minmax(90px,130px)_40px] items-center gap-2",
  li: "mb-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_40px] items-center gap-2 md:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)_minmax(0,.7fr)_minmax(0,1fr)_minmax(0,1fr)_40px_auto]",
  liDesc: "col-span-4 md:col-span-1",
  liTotal: "text-right",
  stats: "mt-3 grid grid-cols-3 gap-2 border-t border-border pt-3",
  statLabel: "text-[.7rem] text-text-muted uppercase",
  statValue: "mt-0.5 font-semibold tabular-nums break-words",
  cardHead: "mb-2.5 grid grid-cols-[minmax(0,1fr)_40px] gap-2",
  fields: "grid grid-cols-1 gap-2 min-[420px]:grid-cols-3",
  fieldWrap: "mb-0 flex min-w-0 flex-col gap-1.5 text-[.82rem] text-text-muted",
  tableWrap: "overflow-x-auto [-webkit-overflow-scrolling:touch]",
  table: "w-full border-collapse text-[.9rem]",
  right: "text-right tabular-nums",
  rowActions: "flex flex-wrap justify-end gap-1.5",
} as const;

/* ---------- Pricing ---------- */

// Positive values use the accent color, losses use the negative red.
function tone(el: HTMLElement, v: number): void {
  el.classList.toggle("text-[#b3412e]", v < 0);
  el.classList.toggle("text-accent", v >= 0);
}

/* ---------- Service catalog and overhead ---------- */

function catalogService(id: string | undefined): Service | undefined {
  return id && id !== "custom" ? db.services.services.find((s) => s.id === id) : undefined;
}

// Taxability of a project: catalog flag, or its own flag when the service is custom
function projectTaxable(p: Project): boolean {
  if (p.serviceId === "custom") return p.taxable === true;
  return catalogService(p.serviceId)?.taxable === true;
}

// Fixed monthly costs spread over billable hours
function overheadPerHour(): number {
  const hours = num(db.pricing.billableHours);
  return hours > 0 ? round2(sum(db.pricing.fixed, "amount") / hours) : 0;
}

// Checks a catalog file before it is saved
function validateCatalog(raw: unknown): { catalog?: ServiceCatalog; error?: string } {
  const o = raw as Partial<ServiceCatalog> | null;
  if (!o || typeof o !== "object") return { error: "Services must be a JSON object." };
  if (o.version !== 1) return { error: 'Set "version": 1.' };
  if (!Array.isArray(o.services)) return { error: '"services" must be a list.' };

  const seen = new Set<string>();
  for (const [i, s] of o.services.entries()) {
    const where = `Service #${i + 1}`;
    if (!s || typeof s !== "object") return { error: `${where} must be an object.` };
    if (typeof s.id !== "string" || !SERVICE_ID_PATTERN.test(s.id)) {
      return { error: `${where}: "id" must use lowercase letters, numbers and dashes.` };
    }
    if (s.id === "custom") return { error: `${where}: "custom" is reserved.` };
    if (seen.has(s.id)) return { error: `${where}: duplicate id "${s.id}".` };
    seen.add(s.id);
    if (typeof s.name !== "string" || !s.name.trim()) return { error: `${where}: "name" is required.` };
    if (typeof s.taxable !== "boolean") return { error: `${where}: "taxable" must be true or false.` };
  }

  return {
    catalog: {
      version: 1,
      services: o.services.map((s) => ({
        id: s.id,
        name: s.name.trim(),
        taxable: s.taxable,
        unit: typeof s.unit === "string" ? s.unit : undefined,
      })),
    },
  };
}

// Options for a service dropdown: catalog entries, then Custom
function serviceOptions(selected: string | undefined): string {
  const options = db.services.services
    .map((s) => `<option value="${esc(s.id)}"${s.id === selected ? " selected" : ""}>${esc(s.name)}${s.taxable ? " (taxable)" : ""}</option>`)
    .join("");
  return `<option value="">— Select service —</option>${options}<option value="custom"${selected === "custom" ? " selected" : ""}>Custom…</option>`;
}

function renderPricing(): void {
  $("fixed").innerHTML =
    db.pricing.fixed
      .map(
        (f, i) => `
      <div class="${CLS.row}">
        <input class="${INPUT_CLS}" data-root="db" data-path="pricing.fixed.${i}.label" value="${esc(f.label)}" placeholder="Expense" aria-label="Expense name">
        <input class="${INPUT_CLS}" type="number" inputmode="decimal" min="0" step="any" data-root="db" data-path="pricing.fixed.${i}.amount" value="${f.amount || ""}" placeholder="0" aria-label="Monthly amount">
        <button class="del-btn" type="button" data-act="delFixed" data-i="${i}" aria-label="Remove expense">×</button>
      </div>`
      )
      .join("") || `<div class="py-1.5 text-text-muted italic">No fixed expenses.</div>`;

  $("projects").innerHTML =
    db.pricing.projects
      .map(
        (p, i) => `
      <article class="min-w-0 rounded-xl border border-border bg-surface-elevated p-4" data-card="${i}">
        <div class="${CLS.cardHead}">
          <input class="${INPUT_CLS} font-semibold" data-root="db" data-path="pricing.projects.${i}.name" value="${esc(p.name)}" placeholder="Project or package" aria-label="Project name">
          <button class="del-btn" type="button" data-act="delProject" data-i="${i}" aria-label="Remove project">×</button>
        </div>
        <div class="mb-2.5 grid gap-2">
          <label class="${CLS.fieldWrap}">Service
            <select class="${INPUT_CLS}" data-root="db" data-path="pricing.projects.${i}.serviceId" aria-label="Service">${serviceOptions(p.serviceId)}</select></label>
          ${
            p.serviceId === "custom"
              ? `<label class="${CLS.fieldWrap}">Custom service name
                   <input class="${INPUT_CLS}" data-root="db" data-path="pricing.projects.${i}.customName" value="${esc(p.customName)}" placeholder="Service name" aria-label="Custom service name"></label>
                 <label class="flex items-center gap-2 text-[.85rem] text-text-muted"><input type="checkbox" data-root="db" data-path="pricing.projects.${i}.taxable"${p.taxable ? " checked" : ""}> Taxable</label>`
              : ""
          }
        </div>
        <div class="${CLS.fields}">
          <label class="${CLS.fieldWrap}">Fee<input class="${INPUT_CLS}" type="number" inputmode="decimal" min="0" step="any" data-root="db" data-path="pricing.projects.${i}.fee" value="${p.fee || ""}" placeholder="0"></label>
          <label class="${CLS.fieldWrap}">Expenses<input class="${INPUT_CLS}" type="number" inputmode="decimal" min="0" step="any" data-root="db" data-path="pricing.projects.${i}.expenses" value="${p.expenses || ""}" placeholder="0"></label>
          <label class="${CLS.fieldWrap}">Est. hours<input class="${INPUT_CLS}" type="number" inputmode="decimal" min="0" step="any" data-root="db" data-path="pricing.projects.${i}.hours" value="${p.hours || ""}" placeholder="0"></label>
        </div>
        <dl class="${CLS.stats}">
          <div><dt class="${CLS.statLabel}">Profit</dt><dd class="${CLS.statValue}" data-s="profit">—</dd></div>
          <div><dt class="${CLS.statLabel}">Margin</dt><dd class="${CLS.statValue}" data-s="margin">—</dd></div>
          <div><dt class="${CLS.statLabel}">$/hr</dt><dd class="${CLS.statValue}" data-s="hourly">—</dd></div>
        </dl>
        <dl class="${CLS.stats} mt-2 border-t-0 pt-0">
          <div><dt class="${CLS.statLabel}">Overhead</dt><dd class="${CLS.statValue}" data-s="overhead">—</dd></div>
          <div><dt class="${CLS.statLabel}">After overhead</dt><dd class="${CLS.statValue}" data-s="afterOverhead">—</dd></div>
          <div><dt class="${CLS.statLabel}">Min. price</dt><dd class="${CLS.statValue}" data-s="minPrice">—</dd></div>
        </dl>
      </article>`
      )
      .join("") || `<div class="py-1.5 text-text-muted italic">No projects yet. Add one to see margins and hourly rates.</div>`;

  $("fromProject").innerHTML =
    db.pricing.projects.map((p, i) => `<option value="${i}">${esc(p.name || "Untitled project")}</option>`).join("") ||
    `<option value="">No projects</option>`;

  recalcPricing();
}

function recalcPricing(): void {
  const P = db.pricing;
  const fixed = sum(P.fixed, "amount");
  const fees = sum(P.projects, "fee");
  const pex = sum(P.projects, "expenses");
  const hrs = sum(P.projects, "hours");
  const net = fees - pex - fixed;
  const income = num(P.income);
  const oh = overheadPerHour();

  $("fixedTotal").textContent = money(fixed);
  $("pIncome").textContent = money(fees);
  $("pCount").textContent = `${P.projects.length} project${P.projects.length === 1 ? "" : "s"}`;
  $("pCosts").textContent = money(pex + fixed);
  $("pNet").textContent = money(net);
  tone($("pNet"), net);

  const gap = net - income;
  $("pGap").textContent =
    income > 0 ? (gap >= 0 ? `${money(gap)} above target` : `${money(-gap)} short of target`) : "Set a target income";

  const margin = fees > 0 ? net / fees : NaN;
  $("pMargin").textContent = pct(margin);
  if (Number.isFinite(margin)) tone($("pMargin"), margin);

  const blended = hrs > 0 ? net / hrs : NaN;
  $("pHourly").textContent = Number.isFinite(blended) ? money(blended) + "/hr" : "—";
  if (Number.isFinite(blended)) tone($("pHourly"), blended);

  $("pHours").textContent = `${hrs} estimated hour${hrs === 1 ? "" : "s"} · overhead ${money(oh)}/hr`;
  $("pNeeded").textContent = money(income + fixed + pex);

  P.projects.forEach((p, i) => {
    const card = document.querySelector<HTMLElement>(`[data-card="${i}"]`);
    if (!card) return;
    const profit = num(p.fee) - num(p.expenses);
    const mg = num(p.fee) > 0 ? profit / num(p.fee) : NaN;
    const hr = num(p.hours) > 0 ? profit / num(p.hours) : NaN;
    const overhead = num(p.hours) * oh;
    const afterOverhead = profit - overhead;
    const minPrice = num(p.expenses) + overhead;

    const set = (key: string, text: string, value: number): void => {
      const el = card.querySelector<HTMLElement>(`[data-s="${key}"]`);
      if (!el) return;
      el.textContent = text;
      if (Number.isFinite(value)) tone(el, value);
    };
    set("profit", money(profit), profit);
    set("margin", pct(mg), mg);
    set("hourly", Number.isFinite(hr) ? money(hr) : "—", hr);
    set("overhead", money(overhead), NaN);
    set("afterOverhead", money(afterOverhead), afterOverhead);
    set("minPrice", money(minPrice), NaN);
  });
}

/* ---------- Invoices ---------- */

function updateDraftTotals(): void {
  const t = totalsOf(draft);
  $("draftTotal").textContent = money(t.total);
  $("draftDeposit").textContent = money(t.deposit);
}

function renderDraft(): void {
  $("items").innerHTML = draft.items
    .map(
      (it, i) => `
      <div class="${CLS.li}" data-line>
        <select class="${INPUT_CLS} col-span-4 md:col-span-1" data-root="draft" data-path="items.${i}.serviceId" aria-label="Service">${serviceOptions(it.serviceId)}</select>
        <input class="${INPUT_CLS} col-span-4 md:col-span-1" data-root="draft" data-path="items.${i}.desc" value="${esc(it.desc)}" placeholder="Description" aria-label="Line description">
        <input class="${INPUT_CLS}" type="number" inputmode="decimal" min="0" step="any" data-root="draft" data-path="items.${i}.qty" value="${it.qty}" placeholder="Qty" aria-label="Quantity">
        <input class="${INPUT_CLS}" type="number" inputmode="decimal" min="0" step="any" data-root="draft" data-path="items.${i}.rate" value="${it.rate || ""}" placeholder="Rate" aria-label="Rate">
        <input class="${INPUT_CLS} ${CLS.liTotal}" data-line-total disabled value="${money(itemTotal(it))}" aria-label="Line total">
        <button class="del-btn" type="button" data-act="delItem" data-i="${i}" aria-label="Remove line">×</button>
        <label class="col-span-4 flex items-center gap-1.5 text-[.85rem] text-text-muted md:col-span-1"><input type="checkbox" data-root="draft" data-path="items.${i}.taxable"${it.taxable ? " checked" : ""}> Taxable</label>
      </div>`
    )
    .join("");
  updateDraftTotals();
  $("nextNo").textContent = formatNumber(db.numbering.next);
}

// Choosing a catalog service fills the description and the taxable flag. Custom keeps what is typed.
function applyLineService(i: number): void {
  const line = draft.items[i];
  if (!line) return;
  const svc = catalogService(line.serviceId);
  if (svc) {
    line.desc = svc.name;
    line.taxable = svc.taxable;
  }
  renderDraft();
}

// Adds the invoice number to a Stripe link, so the payment can be matched in Stripe.
function withReference(url: string, ref: string): string {
  try {
    const u = new URL(url);
    u.searchParams.set("client_reference_id", ref);
    return u.toString();
  } catch {
    return url;
  }
}

// "How to pay" block on the invoice. Only enabled methods that have their details filled in are shown.
function paymentBlockHTML(inv: Invoice, b: Brand): string {
  const pay: PaymentSettings = inv.payment || db.payment;
  const t = totalsOf(inv);
  const hasDeposit = num(inv.depositRate) > 0;
  const dueNow = hasDeposit ? t.deposit : t.total;
  const rows: string[] = [];

  if (pay.stripeEnabled && inv.stripeLink) {
    const url = withReference(inv.stripeLink, inv.number);
    rows.push(`
      <div class="flex flex-wrap items-start justify-between gap-2 py-2">
        <div><strong>Pay by card, Apple Pay or Google Pay</strong><div class="text-[8.5pt] break-all text-[#666]">${esc(url)}</div></div>
        <a class="rounded-md bg-[var(--acc)] px-3 py-1.5 font-sans text-[10pt] font-semibold text-white no-underline" href="${esc(url)}">Pay ${money(dueNow, b)}</a>
      </div>`);
  }
  if (pay.paypalEnabled && pay.paypalUser) {
    const url = `https://paypal.me/${encodeURIComponent(pay.paypalUser)}/${dueNow.toFixed(2)}${b.currency || "USD"}`;
    rows.push(`
      <div class="flex flex-wrap items-start justify-between gap-2 py-2">
        <div><strong>Pay with PayPal</strong><div class="text-[8.5pt] break-all text-[#666]">${esc(url)}</div></div>
        <a class="rounded-md bg-[var(--acc)] px-3 py-1.5 font-sans text-[10pt] font-semibold text-white no-underline" href="${esc(url)}">Pay ${money(dueNow, b)}</a>
      </div>`);
  }
  if (pay.zelleEnabled && pay.zelleContact) {
    rows.push(`
      <div class="py-2">
        <strong>Pay by Zelle</strong>
        <div class="text-[9.5pt] text-[#444]">Send ${money(dueNow, b)} to <strong>${esc(pay.zelleContact)}</strong>. Put <strong>${esc(inv.number)}</strong> in the memo.</div>
      </div>`);
  }
  if (!rows.length) return "";

  return `
      <div class="mt-5 border-t border-[#ddd] pt-3">
        <div class="mb-1 font-sans text-[8.5pt] font-semibold tracking-[.08em] text-[#777] uppercase">How to pay${hasDeposit ? " the deposit" : ""}</div>
        ${rows.join("")}
      </div>`;
}

// Invoice document: always printed in light colors on US Letter, so it uses fixed neutrals plus the brand accent.
function invoiceHTML(inv: Invoice): string {
  const b: Brand = inv.brand || db.brand; // older invoices fall back to the current brand
  const t = totalsOf(inv);
  const addr = (b.address || []).map(esc).join("\n");
  const contact = [b.email, b.phone, b.website, b.taxId ? "Tax ID: " + b.taxId : ""].filter(Boolean).map(esc).join("\n");
  const logo = safeLogo(b.logo);
  const th = "bg-[var(--acc)] px-2 py-1.5 text-left font-sans text-[9pt] font-semibold uppercase text-white";
  const td = "border-b border-[#ddd] p-2 align-top";

  return `
    <div style="--acc:${safeColor(b.accent)}" class="font-sans text-[11pt] leading-[1.45] text-[#1a1a1a]">
      <div class="flex flex-wrap justify-between gap-5 border-b-[3px] border-[var(--acc)] pb-4">
        <div class="min-w-0">
          ${logo ? `<img class="mb-2 block max-h-[.8in] max-w-[2in] object-contain" src="${logo}" alt="">` : ""}
          <div class="font-sans text-[18pt] leading-tight font-bold text-[var(--acc)]">${esc(b.businessName)}</div>
          ${b.tagline ? `<div class="text-[10pt] italic text-[#555]">${esc(b.tagline)}</div>` : ""}
          <div class="mt-1.5 text-[9.5pt] whitespace-pre-line text-[#444]">${[addr, contact].filter(Boolean).join("\n")}</div>
        </div>
        <div class="ml-auto text-right">
          <h3 class="m-0 font-sans text-[22pt] font-bold tracking-[.08em] text-[var(--acc)]">INVOICE</h3>
          <table class="ml-auto mt-1.5 border-collapse text-[10pt]">
            <tr><td class="py-px pr-2.5 text-left text-[#666]">Invoice No.</td><td class="py-px text-right"><strong>${esc(inv.number)}</strong></td></tr>
            <tr><td class="py-px pr-2.5 text-left text-[#666]">Date</td><td class="py-px text-right">${esc(fmtDate(inv.issued))}</td></tr>
            <tr><td class="py-px pr-2.5 text-left text-[#666]">Due</td><td class="py-px text-right">${esc(fmtDate(inv.due))}</td></tr>
          </table>
        </div>
      </div>
      <div class="my-5">
        <div class="mb-0.5 font-sans text-[8.5pt] font-semibold tracking-[.08em] text-[#777] uppercase">Bill to</div>
        <strong>${esc(inv.client.name)}</strong>
        <div class="text-[9.5pt] whitespace-pre-line text-[#444]">${[inv.client.address, inv.client.email].filter(Boolean).map(esc).join("\n")}</div>
      </div>
      <table class="w-full border-collapse text-[10.5pt]">
        <thead><tr>
          <th class="${th}">Description</th><th class="${th} text-right">Qty</th>
          <th class="${th} text-right">Rate</th><th class="${th} text-right">Amount</th>
        </tr></thead>
        <tbody>${inv.items
          .map(
            (it) => `
          <tr>
            <td class="${td}">${esc(it.desc)}</td>
            <td class="${td} text-right">${num(it.qty)}</td>
            <td class="${td} text-right">${money(num(it.rate), b)}</td>
            <td class="${td} text-right">${money(itemTotal(it), b)}</td>
          </tr>`
          )
          .join("")}
        </tbody>
      </table>
      <div class="mt-3 ml-auto w-[min(100%,3.1in)] text-[10.5pt]">
        <div class="flex justify-between py-1"><span>Subtotal</span><span>${money(t.sub, b)}</span></div>
        ${num(inv.taxRate) ? `<div class="flex justify-between py-1"><span>Tax (${num(inv.taxRate)}%)</span><span>${money(t.tax, b)}</span></div>` : ""}
        <div class="mt-1 flex justify-between border-t-2 border-[var(--acc)] pt-2 font-sans text-[13pt] font-bold"><span>${num(inv.depositRate) > 0 ? "Total" : "Total due"}</span><span>${money(t.total, b)}</span></div>
        ${num(inv.depositRate) > 0 ? `
        <div class="mt-2 flex justify-between py-1"><span>Deposit due now (${num(inv.depositRate)}%)</span><span>${money(t.deposit, b)}</span></div>
        <div class="flex justify-between py-1"><span>Balance due on completion</span><span>${money(t.balance, b)}</span></div>` : ""}
      </div>
      ${paidOf(inv) > 0 ? `
      <div class="ml-auto mt-2 w-[min(100%,3.1in)] text-[10.5pt]">
        <div class="flex justify-between py-1"><span>Paid to date</span><span>-${money(paidOf(inv), b)}</span></div>
        <div class="flex justify-between border-t border-[#ddd] pt-2 font-sans text-[12pt] font-bold"><span>Balance due</span><span>${money(balanceOf(inv), b)}</span></div>
      </div>` : ""}
      ${paymentBlockHTML(inv, b)}
      ${inv.notes ? `<div class="mt-5 text-[10pt] whitespace-pre-line"><strong>Notes</strong>\n${esc(inv.notes)}</div>` : ""}
      ${b.paymentInstructions ? `<div class="mt-5 text-[10pt] whitespace-pre-line">${esc(b.paymentInstructions)}</div>` : ""}
      <div class="doc-foot mt-7 border-t border-[#ddd] pt-2.5 text-[9pt] text-[#555]">${esc(b.terms || "")}${b.footer ? "<br>" + esc(b.footer) : ""}</div>
      ${inv.status === "void" ? `<div class="pointer-events-none absolute inset-x-0 top-[40%] -rotate-[18deg] text-center font-sans text-[72pt] font-extrabold text-[rgba(180,40,40,.18)]">VOID</div>` : ""}
    </div>`;
}

const HEAD_CELL = "border-b border-border px-2 py-2.5 text-[.72rem] font-semibold text-text-muted uppercase";
const BODY_CELL = "border-b border-border px-2 py-2.5 align-middle";
const SMALL_BTN =
  "inline-flex cursor-pointer items-center justify-center gap-1 rounded-[10px] border font-semibold transition-colors border-dashed bg-transparent text-accent hover:bg-accent/10 min-h-[34px] px-2.5 py-1 text-[.82rem]";

// Tax tab: taxable and non-taxable totals, per-service breakdown, and estimates. Void invoices are excluded.
function renderTaxTab(): void {
  const live = db.invoices.filter((inv) => inv.status !== "void");
  const groups = new Map<string, { label: string; lines: number; taxable: number; nonTaxable: number }>();
  let taxable = 0;
  let nonTaxable = 0;
  let billed = 0;
  let addedTax = 0;

  for (const inv of live) {
    const totals = totalsOf(inv);
    billed += totals.total;
    addedTax += totals.tax;
    for (const it of inv.items) {
      const amount = itemTotal(it);
      // Catalog services group by id; custom and hand-written lines group by their description
      const key = it.serviceId && it.serviceId !== "custom"
        ? `svc:${it.serviceId}`
        : `${it.serviceId === "custom" ? "custom" : "desc"}:${it.desc.trim().toLowerCase()}`;
      const group = groups.get(key) ?? { label: it.desc.trim(), lines: 0, taxable: 0, nonTaxable: 0 };
      if (it.taxable) {
        taxable += amount;
        group.taxable += amount;
      } else {
        nonTaxable += amount;
        group.nonTaxable += amount;
      }
      group.lines += 1;
      groups.set(key, group);
    }
  }

  const rate = num(db.tax.salesTaxRate);
  const reservePct = num(db.tax.taxReservePercent);
  $("taxStateLabel").textContent = db.tax.state || "—";
  $("taxTaxable").textContent = money(taxable);
  $("taxNonTaxable").textContent = money(nonTaxable);
  $("taxEstimate").textContent = money(round2((taxable * rate) / 100));
  $("taxEstimateLabel").textContent = `${rate}% of taxable total`;
  $("taxAddedToInvoices").textContent = money(addedTax);
  $("taxReserve").textContent = money(round2((billed * reservePct) / 100));
  $("taxReserveLabel").textContent = `${reservePct}% of ${money(billed)} billed`;

  const rows = [...groups.values()].sort((a, b) => b.taxable + b.nonTaxable - (a.taxable + a.nonTaxable));
  $("taxRows").innerHTML = rows.length
    ? rows.map((g) => `
      <tr>
        <td class="${BODY_CELL}">${esc(g.label)}</td>
        <td class="${BODY_CELL} ${CLS.right}">${g.lines}</td>
        <td class="${BODY_CELL} ${CLS.right}">${money(g.taxable)}</td>
        <td class="${BODY_CELL} ${CLS.right}">${money(g.nonTaxable)}</td>
      </tr>`).join("")
    : `<tr><td class="${BODY_CELL}" colspan="4"><span class="italic text-text-muted">No invoice lines yet.</span></td></tr>`;
}

/* ---------- Payments and receivables ---------- */

const METHOD_LABEL: Record<PaymentMethod, string> = {
  card: "Card",
  paypal: "PayPal",
  zelle: "Zelle",
  cash: "Cash",
  check: "Check",
  transfer: "Bank transfer",
  other: "Other",
};

// Invoice whose payments panel is open, and the form values for a new payment
let payInvoice: number | null = null;
let payDraft: { date: string; amount: number; method: PaymentMethod; note: string } = {
  date: today(),
  amount: 0,
  method: "transfer",
  note: "",
};

function paidOf(inv: Invoice): number {
  return round2((inv.payments ?? []).reduce((s, p) => s + num(p.amount), 0));
}

function balanceOf(inv: Invoice): number {
  return round2(totalsOf(inv).total - paidOf(inv));
}

function isOverdue(inv: Invoice): boolean {
  return inv.status !== "void" && balanceOf(inv) > 0 && inv.due < today();
}

// The status shown to the user: paid and partial come from the payments, the rest from the stored status
function statusOf(inv: Invoice): InvoiceStatus {
  if (inv.status === "void") return "void";
  const paid = paidOf(inv);
  if (paid > 0 && balanceOf(inv) <= 0) return "paid";
  if (paid > 0) return "partial";
  return inv.status;
}

function renderReceivables(): void {
  const live = db.invoices.filter((inv) => inv.status !== "void");
  const month = today().slice(0, 7);
  const received = db.invoices.reduce((s, inv) => s + paidOf(inv), 0);
  const thisMonth = db.invoices.reduce(
    (s, inv) => s + (inv.payments ?? []).filter((p) => p.date.startsWith(month)).reduce((a, p) => a + num(p.amount), 0),
    0
  );
  const outstanding = live.reduce((s, inv) => s + Math.max(0, balanceOf(inv)), 0);
  const overdue = live.filter(isOverdue);

  $("recvReceived").textContent = money(round2(received));
  $("recvMonth").textContent = money(round2(thisMonth));
  $("recvOutstanding").textContent = money(round2(outstanding));
  $("recvOverdue").textContent = money(round2(overdue.reduce((s, inv) => s + balanceOf(inv), 0)));
  $("recvOverdueCount").textContent = `${overdue.length} invoice${overdue.length === 1 ? "" : "s"}`;
}

function renderPaymentPanel(): void {
  const panel = $("paymentPanel");
  const inv = payInvoice === null ? undefined : db.invoices[payInvoice];
  panel.hidden = !inv;
  if (!inv) return;

  $("payInvLabel").textContent = `${inv.number} · ${inv.client.name || "No client"}`;
  $("payBalance").textContent = `Balance due: ${money(balanceOf(inv))}`;
  const list = inv.payments ?? [];
  $("payList").innerHTML = list.length
    ? `<div class="${CLS.tableWrap}"><table class="${CLS.table}">
        <thead><tr>
          <th class="${HEAD_CELL} text-left">Date</th>
          <th class="${HEAD_CELL} text-left">Method</th>
          <th class="${HEAD_CELL} text-right">Amount</th>
          <th class="${HEAD_CELL} text-left">Note</th>
          <th class="${HEAD_CELL} text-left"></th>
        </tr></thead>
        <tbody>${list
          .map(
            (p, idx) => `
          <tr>
            <td class="${BODY_CELL}">${esc(fmtDate(p.date))}</td>
            <td class="${BODY_CELL}">${esc(METHOD_LABEL[p.method] ?? p.method)}</td>
            <td class="${BODY_CELL} ${CLS.right}">${money(num(p.amount))}</td>
            <td class="${BODY_CELL}">${esc(p.note)}</td>
            <td class="${BODY_CELL}"><button class="${SMALL_BTN}" type="button" data-act="delPayment" data-p="${idx}">Remove</button></td>
          </tr>`
          )
          .join("")}
        </tbody>
      </table></div>`
    : `<div class="py-1.5 text-text-muted italic">No payments recorded yet.</div>`;
}

function openPayments(i: number): void {
  payInvoice = i;
  payDraft = { date: today(), amount: balanceOf(db.invoices[i]), method: "transfer", note: "" };
  renderPaymentPanel();
  syncInputs();
  $("paymentPanel").scrollIntoView({ behavior: "smooth", block: "start" });
}

function addPayment(): void {
  if (payInvoice === null) return;
  const inv = db.invoices[payInvoice];
  if (!inv) return;

  const errors: string[] = [];
  document.querySelectorAll<FormControl>("[data-root='pay'][data-path]").forEach((el) => {
    const message = checkField(el);
    if (message) errors.push(`${fieldName(el)}: ${message}`);
  });
  if (errors.length) {
    showStatus(errors[0]);
    toast("Fix the payment fields first");
    return;
  }

  inv.payments = [
    ...(inv.payments ?? []),
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: payDraft.date,
      amount: round2(num(payDraft.amount)),
      method: payDraft.method,
      note: payDraft.note.trim(),
    },
  ];
  save();
  showStatus("");
  payDraft.amount = balanceOf(inv);
  payDraft.note = "";
  renderInvoices();
  syncInputs();
  toast(balanceOf(inv) <= 0 ? `${inv.number} is paid in full` : "Payment recorded");
}

function deletePayment(p: number): void {
  if (payInvoice === null) return;
  const inv = db.invoices[payInvoice];
  if (!inv || !window.confirm("Remove this payment?")) return;
  inv.payments = (inv.payments ?? []).filter((_, idx) => idx !== p);
  save();
  payDraft.amount = balanceOf(inv);
  renderInvoices();
  syncInputs();
}

/* ---------- Invoice history ---------- */

function renderInvoices(): void {
  const rows = db.invoices.map((inv, i) => ({ inv, i })).reverse();

  $("invList").innerHTML = rows.length
    ? `
      <div class="${CLS.tableWrap}"><table class="${CLS.table}">
        <thead><tr>
          <th class="${HEAD_CELL} text-left">No.</th>
          <th class="${HEAD_CELL} text-left">Client</th>
          <th class="${HEAD_CELL} text-left">Issued</th>
          <th class="${HEAD_CELL} text-left">Due</th>
          <th class="${HEAD_CELL} text-right">Total</th>
          <th class="${HEAD_CELL} text-right">Balance</th>
          <th class="${HEAD_CELL} text-left">Status</th>
          <th class="${HEAD_CELL} text-left"></th>
        </tr></thead>
        <tbody>${rows
          .map(({ inv, i }) => {
            const status = isOverdue(inv) ? "overdue" : statusOf(inv);
            const pillClass = status === "overdue" ? "border-[#b3412e] text-[#b3412e]" : "border-border text-text-muted";
            return `
          <tr>
            <td class="${BODY_CELL}"><strong>${esc(inv.number)}</strong></td>
            <td class="${BODY_CELL}">${esc(inv.client.name)}</td>
            <td class="${BODY_CELL}">${esc(fmtDate(inv.issued))}</td>
            <td class="${BODY_CELL}">${esc(fmtDate(inv.due))}</td>
            <td class="${BODY_CELL} ${CLS.right}">${money(totalsOf(inv).total)}</td>
            <td class="${BODY_CELL} ${CLS.right}">${inv.status === "void" ? "—" : money(balanceOf(inv))}</td>
            <td class="${BODY_CELL}"><span class="rounded-full border px-2.5 py-0.5 text-[.72rem] whitespace-nowrap capitalize ${pillClass}">${esc(status)}</span></td>
            <td class="${BODY_CELL}"><div class="${CLS.rowActions}">
              <button class="${SMALL_BTN}" type="button" data-act="view" data-i="${i}">View / Print</button>
              ${inv.status !== "void" ? `<button class="${SMALL_BTN}" type="button" data-act="payments" data-i="${i}">Payments</button>` : ""}
              ${inv.status === "draft" ? `<button class="${SMALL_BTN}" type="button" data-act="status" data-i="${i}" data-s="sent">Mark sent</button>` : ""}
              ${inv.status !== "void" ? `<button class="${SMALL_BTN}" type="button" data-act="status" data-i="${i}" data-s="void">Void</button>` : ""}
            </div></td>
          </tr>`;
          })
          .join("")}
        </tbody>
      </table></div>`
    : `<div class="py-1.5 text-text-muted italic">No invoices yet. Numbers are assigned in sequence when you create one and are never reused.</div>`;

  $("nextNo").textContent = formatNumber(db.numbering.next);
  renderReceivables();
  renderPaymentPanel();
  renderTaxTab();
}

function showPreview(i: number): void {
  const inv = db.invoices[i];
  if (!inv) return;
  viewIndex = i;
  $("doc").innerHTML = invoiceHTML(inv);
  $("previewLabel").textContent = `${inv.number} · ${inv.client.name || "No client"} · ${statusOf(inv)}`;
  $("previewWrap").hidden = false;
  $("previewWrap").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- Settings drawer ---------- */

const DRAWER_OPEN = ["translate-x-0", "visible"];
const DRAWER_CLOSED = ["translate-x-full", "invisible"];
let lastFocus: HTMLElement | null = null;

function openSettings(): void {
  lastFocus = document.activeElement as HTMLElement | null;
  renderBrandEditor();
  renderServicesEditor();
  const overlay = $("overlay");
  overlay.hidden = false;
  requestAnimationFrame(() => {
    overlay.classList.replace("opacity-0", "opacity-100");
  });
  const panel = $("settings");
  panel.classList.remove(...DRAWER_CLOSED);
  panel.classList.add(...DRAWER_OPEN);
  panel.setAttribute("aria-hidden", "false");
  $("openSettings").setAttribute("aria-expanded", "true");
  panel.querySelector<HTMLElement>("[data-act='closeSettings']")?.focus();
}

function closeSettings(): void {
  const panel = $("settings");
  const overlay = $("overlay");
  panel.classList.remove(...DRAWER_OPEN);
  panel.classList.add(...DRAWER_CLOSED);
  panel.setAttribute("aria-hidden", "true");
  overlay.classList.replace("opacity-100", "opacity-0");
  $("openSettings").setAttribute("aria-expanded", "false");
  window.setTimeout(() => {
    if (!panel.classList.contains("translate-x-0")) overlay.hidden = true;
  }, 300);
  lastFocus?.focus();
}

function renderBrandEditor(): void {
  syncInputs(); // fills the default-deposit input
  $<HTMLTextAreaElement>("brandJson").value = JSON.stringify(db.brand, null, 2);
  $("brandErr").textContent = "";
  renderLogoPreview();
}

function renderLogoPreview(): void {
  const el = $("logoPreview");
  const logo = safeLogo(db.brand.logo);
  el.innerHTML = logo
    ? `<img class="max-h-full max-w-full object-contain" src="${logo}" alt="">`
    : `<span class="text-[.72rem] text-text-muted">No logo</span>`;
}

function renderServicesEditor(): void {
  $<HTMLTextAreaElement>("servicesJson").value = JSON.stringify(db.services, null, 2);
  $("servicesErr").textContent = "";
}

function applyServicesJson(): void {
  let parsed: unknown;
  try {
    parsed = JSON.parse($<HTMLTextAreaElement>("servicesJson").value);
  } catch {
    $("servicesErr").textContent = "That isn't valid JSON.";
    return;
  }
  const result = validateCatalog(parsed);
  if (!result.catalog) {
    $("servicesErr").textContent = result.error ?? "Invalid services file.";
    return;
  }
  db.services = result.catalog;
  save();
  renderAll();
  renderServicesEditor();
  toast("Services updated");
}

/* ---------- Render ---------- */

function renderAll(): void {
  renderPricing();
  renderDraft();
  renderInvoices();
  renderTaxTab();
  if (viewIndex !== null && db.invoices[viewIndex]) showPreview(viewIndex);
  renderLogoPreview();
}

// Puts saved values back into inputs, except the one the user is typing in.
function syncInputs(): void {
  document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[data-path]").forEach((el) => {
    if (document.activeElement === el) return;
    const src: unknown = el.dataset.root === "draft" ? draft : el.dataset.root === "pay" ? payDraft : db;
    const stored = getPath(src, el.dataset.path ?? "");
    if (el instanceof HTMLInputElement && el.type === "checkbox") el.checked = stored === true;
    else el.value = String(stored ?? "");
  });
}

/* ---------- Export and import ---------- */

function downloadText(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function snapshot(): AppData {
  return { ...db, exportedAt: new Date().toISOString() };
}

function exportData(): void {
  const text = JSON.stringify(snapshot(), null, 2);
  $<HTMLTextAreaElement>("exportBox").value = text;
  const name = `aosetvisuals-finance-${today()}.json`;
  try {
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Downloading " + name);
  } catch {
    toast("Download unavailable. Copy the JSON from the box below.");
  }
}

async function copyExport(): Promise<void> {
  const box = $<HTMLTextAreaElement>("exportBox");
  if (!box.value) box.value = JSON.stringify(snapshot(), null, 2);
  try {
    await navigator.clipboard.writeText(box.value);
    toast("JSON copied");
  } catch {
    box.select();
    toast("Press Ctrl/Cmd+C to copy");
  }
}

function importText(text: string): void {
  const err = $("importErr");
  err.textContent = "";
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    err.textContent = "That isn't valid JSON.";
    return;
  }
  if (!isAppData(parsed)) {
    err.textContent = "This file doesn't look like a Finance Dashboard export.";
    return;
  }
  if (!window.confirm("Replace current data with this file? Export first if you want a backup.")) return;

  db = { ...seed(), ...parsed, brand: { ...clone(DEFAULT_BRAND), ...parsed.brand } };
  draft = blankDraft();
  viewIndex = null;
  $("previewWrap").hidden = true;
  save();
  renderAll();
  syncInputs();
  toast("Data imported");
}

/* ---------- Events ---------- */

document.addEventListener("input", (e: Event) => {
  const el = e.target as FormControl;
  if (!el.dataset.path) return;

  // Invalid values are not stored: the last valid value stays in the data until the user fixes the field
  const message = checkField(el);
  if (message) {
    showStatus(`${fieldName(el)}: ${message}`);
    return;
  }
  showStatus("");

  const isDraft = el.dataset.root === "draft";
  const root: Record<string, any> = isDraft ? draft : el.dataset.root === "pay" ? payDraft : db;
  // Dropdown changes that also update other fields
  if (el instanceof HTMLSelectElement && el.dataset.root === "draft" && /^items\.\d+\.serviceId$/.test(el.dataset.path)) {
    setPath(draft, el.dataset.path, el.value);
    applyLineService(Number(el.dataset.path.split(".")[1]));
    return;
  }
  if (el instanceof HTMLSelectElement && el.dataset.root === "db" && /^pricing\.projects\.\d+\.serviceId$/.test(el.dataset.path)) {
    setPath(db, el.dataset.path, el.value);
    save();
    renderPricing();
    return;
  }
  let value: unknown = el.value;
  if (el instanceof HTMLInputElement && el.type === "checkbox") value = el.checked;
  else if (el instanceof HTMLInputElement && el.type === "number") value = num(el.value);
  setPath(root, el.dataset.path, value);

  if (isDraft) {
    updateDraftTotals();
    const idx = Number(el.dataset.path.split(".")[1]);
    const row = el.closest<HTMLElement>("[data-line]");
    const lineTotal = row?.querySelector<HTMLInputElement>("[data-line-total]");
    if (lineTotal && draft.items[idx]) lineTotal.value = money(itemTotal(draft.items[idx]));
  } else {
    save();
    if (el.dataset.path.startsWith("pricing")) recalcPricing();
    if (el.dataset.path.startsWith("tax")) renderTaxTab();
  }
});

document.addEventListener("click", (e: Event) => {
  const target = e.target as HTMLElement;

  const tab = target.closest<HTMLElement>("[data-tab]");
  if (tab) {
    document.querySelectorAll<HTMLElement>("[data-tab]").forEach((t) => {
      t.setAttribute("aria-selected", String(t === tab));
    });
    for (const name of ["pricing", "invoices", "tax", "data"]) {
      $("tab-" + name).hidden = name !== tab.dataset.tab;
    }
    return;
  }

  const btn = target.closest<HTMLElement>("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  const i = Number(btn.dataset.i);

  switch (act) {
    case "addFixed":
      db.pricing.fixed.push({ label: "", amount: 0 });
      save();
      renderPricing();
      break;
    case "delFixed":
      db.pricing.fixed.splice(i, 1);
      save();
      renderPricing();
      break;
    case "addProject":
      db.pricing.projects.push({ name: "", fee: 0, expenses: 0, hours: 0 });
      save();
      renderPricing();
      break;
    case "delProject":
      db.pricing.projects.splice(i, 1);
      save();
      renderPricing();
      break;

    case "addItem":
      draft.items.push({ desc: "", qty: 1, rate: 0, taxable: false });
      renderDraft();
      break;
    case "delItem":
      draft.items.splice(i, 1);
      if (!draft.items.length) draft.items.push({ desc: "", qty: 1, rate: 0, taxable: false });
      renderDraft();
      break;
    case "fromProject": {
      const p = db.pricing.projects[Number($<HTMLSelectElement>("fromProject").value)];
      if (!p) {
        toast("Add a project on the Pricing tab first");
        break;
      }
      draft.items.push({ desc: p.name || "Project fee", qty: 1, rate: num(p.fee), taxable: projectTaxable(p), serviceId: p.serviceId || undefined });
      renderDraft();
      break;
    }
    case "resetDraft":
      draft = blankDraft();
      clearAllErrors();
      renderDraft();
      syncInputs();
      break;
    case "createInvoice": {
      const errors = validateDraftForm();
      if (errors.length) {
        showStatus(errors[0]);
        toast(`Fix ${errors.length} field${errors.length > 1 ? "s" : ""} before creating the invoice`);
        break;
      }
      const items = draft.items.filter((it) => it.desc.trim());
      if (!items.length) {
        showStatus("Line items: add at least one description");
        break;
      }
      const inv: Invoice = {
        ...clone(draft),
        items,
        number: formatNumber(db.numbering.next),
        status: "draft",
        createdAt: new Date().toISOString(),
        brand: clone(db.brand), // snapshot: later brand edits don't change this invoice
        payment: clone(db.payment),
      };
      db.numbering.next += 1;
      db.invoices.push(inv);
      save();
      draft = blankDraft();
      renderDraft();
      syncInputs();
      renderInvoices();
      showPreview(db.invoices.length - 1);
      toast(`Created ${inv.number}`);
      break;
    }
    case "view":
      showPreview(i);
      break;
    case "payments":
      openPayments(i);
      break;
    case "closePayments":
      payInvoice = null;
      renderPaymentPanel();
      break;
    case "addPayment":
      addPayment();
      break;
    case "delPayment":
      deletePayment(Number(btn.dataset.p));
      break;
    case "closePreview":
      $("previewWrap").hidden = true;
      viewIndex = null;
      break;
    case "status": {
      const inv = db.invoices[i];
      if (!inv) break;
      const next = btn.dataset.s as InvoiceStatus;
      if (next === "void" && !window.confirm(`Void ${inv.number}? Its number stays in the sequence.`)) break;
      inv.status = next;
      save();
      renderInvoices();
      if (viewIndex === i) showPreview(i);
      break;
    }
    case "print":
      window.print();
      break;

    case "closeSettings":
      closeSettings();
      break;
    case "applyServices":
      applyServicesJson();
      break;
    case "resetServices":
      if (window.confirm("Reset the services list to the starter list? Existing invoices keep their own copy.")) {
        db.services = clone(DEFAULT_SERVICES);
        save();
        renderAll();
        renderServicesEditor();
        toast("Services reset");
      }
      break;
    case "exportServices":
      downloadText("aosetvisuals-services.json", JSON.stringify(db.services, null, 2));
      break;
    case "applyBrand": {
      try {
        const parsed: unknown = JSON.parse($<HTMLTextAreaElement>("brandJson").value);
        const nb = parsed as Partial<Brand> | null;
        if (!nb || typeof nb !== "object" || typeof nb.businessName !== "string") {
          throw new Error("businessName (text) is required");
        }
        db.brand = { ...clone(DEFAULT_BRAND), ...nb, logo: db.brand.logo || nb.logo || "" };
        save();
        renderAll();
        renderBrandEditor();
        toast("Brand applied");
      } catch (err) {
        $("brandErr").textContent = "Couldn't apply: " + (err instanceof Error ? err.message : String(err));
      }
      break;
    }
    case "resetBrand":
      if (window.confirm("Reset brand to the default? Your logo is kept.")) {
        db.brand = { ...clone(DEFAULT_BRAND), logo: db.brand.logo };
        save();
        renderAll();
        renderBrandEditor();
        toast("Brand reset");
      }
      break;
    case "removeLogo":
      db.brand.logo = "";
      save();
      renderAll();
      renderBrandEditor();
      break;

    case "export":
      exportData();
      break;
    case "copyExport":
      void copyExport();
      break;
    case "importPaste":
      importText($<HTMLTextAreaElement>("importBox").value);
      break;
  }
});

document.addEventListener("keydown", (e: KeyboardEvent) => {
  if (e.key === "Escape" && $("settings").classList.contains("translate-x-0")) closeSettings();
});

$("overlay").addEventListener("click", closeSettings);
$("openSettings").addEventListener("click", openSettings);

$<HTMLInputElement>("logoFile").addEventListener("change", (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  if (file.size > 300 * 1024) {
    toast("Logo is over 300 KB. Please use a smaller file.");
    input.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const logo = safeLogo(String(reader.result));
    if (!logo) {
      toast("That file type isn't supported");
      return;
    }
    db.brand.logo = logo;
    save();
    renderAll();
    renderBrandEditor();
    toast("Logo added");
  };
  reader.readAsDataURL(file);
  input.value = "";
});

$<HTMLInputElement>("servicesFile").addEventListener("change", (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    $<HTMLTextAreaElement>("servicesJson").value = String(reader.result);
    toast("File loaded. Click Apply to save it.");
  };
  reader.readAsText(file);
  input.value = "";
});

$<HTMLInputElement>("importFile").addEventListener("change", (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => importText(String(reader.result));
  reader.readAsText(file);
  input.value = "";
});

/* ---------- Init ---------- */

// One-time migration: invoices marked "paid" before payment tracking get a payment record for the full total
for (const inv of db.invoices) {
  if (inv.status === "paid" && !(inv.payments ?? []).length) {
    inv.payments = [{
      id: `migrated-${inv.number}`,
      date: inv.issued,
      amount: totalsOf(inv).total,
      method: "other",
      note: "Migrated: marked paid before payment tracking",
    }];
    inv.status = "sent";
    save();
  }
}

// Older saved data may lack the new fields: fill them with defaults
db.services = validateCatalog(db.services).catalog ?? clone(DEFAULT_SERVICES);
db.pricing.billableHours = num(db.pricing.billableHours) > 0 ? db.pricing.billableHours : 120;

renderServicesEditor();
renderAll();
syncInputs();

export {};
