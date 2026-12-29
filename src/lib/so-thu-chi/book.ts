import { FUND_DEBT, VAT_DEDUCTION, VAT_DIRECT, JOURNAL_ROWS, type LedgerCore } from "./common";
import type { EngineConfig, EngineEntry } from "./engine";

/** One line of the journal, as the app keeps it on the user's phone. */
export type BookEntry = {
  id: string;
  /** "yyyy-mm-dd" */
  date: string;
  /** Name of a group of the ledger spec. */
  group: string;
  in?: number;
  out?: number;
  vat?: number;
  /** A fund name, or "Ghi nợ" for a credit sale or purchase. */
  fund: string;
  docType?: string;
  invoice?: string;
  partner?: string;
  content?: string;
  note?: string;
  /** Two rows of one move between funds share this id. */
  pair?: string;
};

export type Book = {
  v: 1;
  year: number;
  method: typeof VAT_DEDUCTION | typeof VAT_DIRECT;
  /** Up to 4 names. The first one is cash. A blank name is an unused slot. */
  funds: string[];
  openFunds: Record<string, number>;
  openStock: number;
  openReceivable: number;
  openPayable: number;
  /** Closing stock of each month. null = not counted yet. */
  stock: (number | null)[];
  /** The revenue group the user sells under, chosen once. */
  revenueGroup: string;
  company: string;
  entries: BookEntry[];
};

export const STORE_KEY = "sotay_so_thu_chi_v1";

export function emptyBook(spec: Pick<LedgerCore, "funds">, year: number): Book {
  return {
    v: 1,
    year,
    method: VAT_DEDUCTION,
    funds: [spec.funds[0], spec.funds[1], spec.funds[2], ""],
    openFunds: {},
    openStock: 0,
    openReceivable: 0,
    openPayable: 0,
    stock: new Array(12).fill(null),
    revenueGroup: "",
    company: "",
    entries: [],
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const num = (value: unknown): number | undefined => (typeof value === "number" && Number.isFinite(value) ? value : undefined);
const str = (value: unknown): string | undefined => (typeof value === "string" ? value : undefined);

/** Reads what was saved or restored from a backup. Anything that does not look like a book gives null. */
export function parseBook(raw: string, spec: Pick<LedgerCore, "funds">): Book | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value) || value.v !== 1 || !Array.isArray(value.entries)) return null;
  const base = emptyBook(spec, num(value.year) ?? new Date().getFullYear());
  const funds = Array.isArray(value.funds) ? value.funds.map((name) => (typeof name === "string" ? name : "")).slice(0, 4) : base.funds;
  while (funds.length < 4) funds.push("");
  const openFunds: Record<string, number> = {};
  if (isRecord(value.openFunds)) for (const [name, amount] of Object.entries(value.openFunds)) if (num(amount) !== undefined) openFunds[name] = amount as number;
  const stock = Array.isArray(value.stock) ? value.stock.slice(0, 12).map((v) => (num(v) === undefined ? null : (v as number))) : base.stock;
  while (stock.length < 12) stock.push(null);
  const entries: BookEntry[] = [];
  for (const item of value.entries.slice(0, JOURNAL_ROWS)) {
    if (!isRecord(item)) continue;
    const id = str(item.id);
    const date = str(item.date);
    const group = str(item.group);
    const fund = str(item.fund);
    if (!id || !date || group === undefined || fund === undefined) continue;
    entries.push({
      id,
      date,
      group,
      fund,
      in: num(item.in),
      out: num(item.out),
      vat: num(item.vat),
      docType: str(item.docType),
      invoice: str(item.invoice),
      partner: str(item.partner),
      content: str(item.content),
      note: str(item.note),
      pair: str(item.pair),
    });
  }
  return {
    ...base,
    year: num(value.year) ?? base.year,
    method: value.method === VAT_DIRECT ? VAT_DIRECT : VAT_DEDUCTION,
    funds,
    openFunds,
    openStock: num(value.openStock) ?? 0,
    openReceivable: num(value.openReceivable) ?? 0,
    openPayable: num(value.openPayable) ?? 0,
    stock,
    revenueGroup: str(value.revenueGroup) ?? "",
    company: str(value.company) ?? "",
    entries,
  };
}

/** Entries in the order of the journal: by date, then in the order they were typed. */
export function sortedEntries(book: Book): BookEntry[] {
  return book.entries
    .map((entry, order) => ({ entry, order }))
    .sort((a, b) => (a.entry.date < b.entry.date ? -1 : a.entry.date > b.entry.date ? 1 : a.order - b.order))
    .map(({ entry }) => entry);
}

export function toEngine(book: Book): { config: EngineConfig; entries: EngineEntry[]; ordered: BookEntry[] } {
  const ordered = sortedEntries(book);
  return {
    ordered,
    config: {
      year: book.year,
      method: book.method,
      funds: book.funds,
      openFunds: book.openFunds,
      openStock: book.openStock,
      openReceivable: book.openReceivable,
      openPayable: book.openPayable,
      stock: book.stock,
    },
    entries: ordered.map((entry) => ({
      date: entry.date,
      doc: undefined,
      content: entry.content,
      group: entry.group,
      in: entry.in,
      out: entry.out,
      vat: entry.vat,
      fund: entry.fund,
      docType: entry.docType,
      invoice: entry.invoice,
      partner: entry.partner,
      note: entry.note,
    })),
  };
}

/** Today in the user's own time zone, as "yyyy-mm-dd". */
export function today(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** Fund names the user can pick: the named funds. "Ghi nợ" is added by the forms that use it. */
export function fundChoices(book: Book): string[] {
  return book.funds.filter(Boolean);
}

export function isDebtFund(fund: string): boolean {
  return fund === FUND_DEBT;
}
