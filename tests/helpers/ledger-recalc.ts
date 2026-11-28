import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import ExcelJS from "exceljs";
import {
  DOC,
  FUND_DEBT,
  JC,
  KIND,
  NO,
  SHEETS,
  VAT_DEDUCTION,
  VAT_DIRECT,
  YES,
  buildLedgerWorkbook,
  ledgerLayout,
  type LedgerSpec,
} from "@/lib/so-ke-toan";

/** Helpers for the tests that fill the workbook, let LibreOffice recalculate it and compare with a model written here. */

export const HAS_LIBREOFFICE = spawnSync("soffice", ["--version"]).status === 0;

export const day = (d: number, m: number, y = 2026) => new Date(Date.UTC(y, m - 1, d));

export type Entry = {
  date?: Date | string | null;
  doc?: string;
  content?: string;
  group?: string | null;
  in?: number | string;
  out?: number | string;
  vat?: number | string;
  fund?: string | null;
  docType?: string;
  invoice?: string;
  partner?: string;
};

export type GroupEdit = { index: number; name?: string; kind?: string; vatRate?: number | null; deductible?: boolean };

export type Config = {
  year: number;
  method: typeof VAT_DEDUCTION | typeof VAT_DIRECT;
  /** Opening balance of the funds, by fund name. */
  openFunds: Record<string, number>;
  openStock: number;
  openReceivable: number;
  openPayable: number;
  /** Closing stock typed on the Summary sheet, January to December. Missing or null = left blank. */
  stock?: (number | null)[];
  /** Edits on the group list, by position in [income groups..., expense groups...]. */
  groupEdits?: GroupEdit[];
  /** Fund names, for the 4 slots of the Setup sheet. Default: the funds of the spec and an empty slot. */
  funds?: string[];
  /** Real balance typed on the Check sheet, by fund name. */
  actual?: Record<string, number>;
  lookup?: string;
};

export type EffectiveGroup = { name: string; kind: string; deductible: boolean; vatRate: number | null; income: boolean };

export function effectiveGroups(spec: LedgerSpec, cfg: Config): EffectiveGroup[] {
  const groups: EffectiveGroup[] = [
    ...spec.income_groups.map((g) => ({
      name: g.name,
      kind: g.kind,
      deductible: true,
      vatRate: g.vat_direct_rate ?? null,
      income: true,
    })),
    ...spec.expense_groups.map((g) => ({
      name: g.name,
      kind: g.kind,
      deductible: g.deductible !== false,
      vatRate: null,
      income: false,
    })),
  ];
  for (const edit of cfg.groupEdits ?? []) {
    const group = groups[edit.index];
    if (edit.name !== undefined) group.name = edit.name;
    if (edit.kind !== undefined) group.kind = edit.kind;
    if (edit.vatRate !== undefined) group.vatRate = edit.vatRate;
    if (edit.deductible !== undefined) group.deductible = edit.deductible;
  }
  return groups;
}

export function fundNamesOf(spec: LedgerSpec, cfg: Config): string[] {
  return cfg.funds ?? [spec.funds[0], spec.funds[1], spec.funds[2], ""];
}

/** Writes the setup, the stock inputs and the journal entries into a freshly built workbook. */
export function fillWorkbook(workbook: ExcelJS.Workbook, spec: LedgerSpec, cfg: Config, entries: (Entry | null)[]) {
  const L = ledgerLayout(spec);
  const setup = workbook.getWorksheet(SHEETS.setup)!;
  setup.getCell(L.setup.year).value = cfg.year;
  setup.getCell(L.setup.vatMethod).value = cfg.method;
  const funds = fundNamesOf(spec, cfg);
  L.setup.fundRows.forEach((row, i) => {
    setup.getCell(row, 1).value = funds[i] || null;
    setup.getCell(row, 2).value = funds[i] ? (cfg.openFunds[funds[i]] ?? 0) : 0;
  });
  setup.getCell(L.setup.openStock).value = cfg.openStock;
  setup.getCell(L.setup.openReceivable).value = cfg.openReceivable;
  setup.getCell(L.setup.openPayable).value = cfg.openPayable;
  for (const edit of cfg.groupEdits ?? []) {
    const row = L.setup.incomeFirst + edit.index;
    if (edit.name !== undefined) setup.getCell(row, 1).value = edit.name || null;
    if (edit.kind !== undefined) setup.getCell(row, 3).value = edit.kind || null;
    if (edit.vatRate !== undefined) setup.getCell(row, 5).value = edit.vatRate;
    if (edit.deductible !== undefined) setup.getCell(row, 4).value = edit.deductible ? YES : NO;
  }

  const summary = workbook.getWorksheet(SHEETS.summary)!;
  (cfg.stock ?? []).forEach((value, month) => {
    if (value !== null && value !== undefined) summary.getCell(L.summary.stockInput, month + 2).value = value;
  });

  const check = workbook.getWorksheet(SHEETS.check)!;
  funds.forEach((name, i) => {
    if (name && cfg.actual && name in cfg.actual) check.getCell(L.check.fundFirst + i, 3).value = cfg.actual[name];
  });
  if (cfg.lookup) check.getCell(L.check.lookupName, 2).value = cfg.lookup;

  const journal = workbook.getWorksheet(SHEETS.journal)!;
  entries.forEach((entry, i) => {
    if (!entry) return;
    const row = L.journal.first + i;
    const cells: [number, ExcelJS.CellValue | undefined | null][] = [
      [1, entry.date],
      [2, entry.doc],
      [3, entry.content],
      [4, entry.group],
      [5, entry.in],
      [6, entry.out],
      [7, entry.vat],
      [8, entry.fund],
      [9, entry.docType],
      [10, entry.invoice],
      [11, entry.partner],
    ];
    for (const [column, value] of cells) {
      if (value !== null && value !== undefined && value !== "") journal.getCell(row, column).value = value;
    }
  });
}

/** Lets LibreOffice calculate every formula and returns the workbook it saves. */
export async function recalculate(workbook: ExcelJS.Workbook): Promise<ExcelJS.Workbook> {
  const dir = mkdtempSync(path.join(os.tmpdir(), "so-ke-toan-"));
  try {
    const input = path.join(dir, "so.xlsx");
    await workbook.xlsx.writeFile(input);
    execFileSync(
      "soffice",
      [`-env:UserInstallation=file://${dir}/profile`, "--headless", "--norestore", "--convert-to", "xlsx", "--outdir", path.join(dir, "out"), input],
      { stdio: "ignore", timeout: 280_000 },
    );
    const result = new ExcelJS.Workbook();
    await result.xlsx.readFile(path.join(dir, "out", "so.xlsx"));
    return result;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * Value of a cell after LibreOffice calculated it. exceljs drops a formula result of 0 when it reads the file
 * back, so a formula without a result comes back as "": use `num` where a number is expected.
 */
export function valueAt(ws: ExcelJS.Worksheet, address: string): number | string {
  const raw = ws.getCell(address).value;
  const value = raw !== null && typeof raw === "object" && "result" in raw ? raw.result : raw;
  if (typeof value === "number") return value;
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return "error" in value ? String((value as { error: string }).error) : "";
  return String(value);
}

export const num = (ws: ExcelJS.Worksheet, address: string): number => {
  const value = valueAt(ws, address);
  return typeof value === "number" ? value : value === "" ? 0 : Number.NaN;
};

// ---------------------------------------------------------------------------------------------
// The model: the same books, worked out here from the entries, not from the workbook formulas.
// ---------------------------------------------------------------------------------------------

export type Series = number[];
export type Model = {
  totalIn: Series;
  totalOut: Series;
  net: Series;
  fundEnd: Record<string, Series>;
  totalMoney: Series;
  receivable: Series;
  payable: Series;
  stockUsed: Series;
  revenue: Series;
  otherIncome: Series;
  stockOpen: Series;
  purchases: Series;
  stockClose: Series;
  cogs: Series;
  opex: Series;
  vatCost: Series;
  profit: Series;
  nonDocs: Series;
  nonGroups: Series;
  profitTax: Series;
  vatOut: Series;
  vatIn: Series;
  vatNotDeductible: Series;
  vatDeduction: Series;
  vatDirect: Series;
  vatPayable: Series;
  incomeDetail: Record<string, Series>;
  expenseDetail: Record<string, Series>;
  /** Cash-flag per entry index (same-day cash purchases from one partner add up). */
  cashFlag: boolean[];
};

const zeros = (): Series => new Array(12).fill(0);
const roundAway = (x: number) => (x < 0 ? -Math.round(-x) : Math.round(x));
const cumulative = (series: Series): Series => {
  let sum = 0;
  return series.map((value) => (sum += value));
};

export function model(spec: LedgerSpec, cfg: Config, entries: (Entry | null)[]): Model {
  const groups = effectiveGroups(spec, cfg);
  const byName = new Map(groups.filter((g) => g.name).map((g) => [g.name, g]));
  const fundNames = fundNamesOf(spec, cfg).filter(Boolean);
  const cash = fundNames[0];
  const limit = 5_000_000;
  const direct = cfg.method === VAT_DIRECT;
  const rows = entries.map((entry, index) => ({ entry, index })).filter((x): x is { entry: Entry; index: number } => x.entry !== null);

  const m = (entry: Entry): number => {
    const date = entry.date instanceof Date ? entry.date : null;
    if (!date || date.getUTCFullYear() !== cfg.year) return -1;
    return date.getUTCMonth();
  };
  const amount = (value: number | string | undefined) => (typeof value === "number" ? value : 0);

  const cashFlag: boolean[] = entries.map(() => false);
  for (const { entry, index } of rows) {
    const out = amount(entry.out);
    if (entry.fund !== cash || out === 0) continue;
    if (out >= limit) {
      cashFlag[index] = true;
      continue;
    }
    if (!entry.partner) continue;
    const sameDay = rows
      .filter(({ entry: other }) => other.fund === cash && other.partner === entry.partner && other.date instanceof Date && entry.date instanceof Date && other.date.getTime() === entry.date.getTime())
      .reduce((sum, { entry: other }) => sum + amount(other.out), 0);
    if (sameDay >= limit) cashFlag[index] = true;
  }

  const result: Model = {
    totalIn: zeros(), totalOut: zeros(), net: zeros(), fundEnd: {}, totalMoney: zeros(), receivable: zeros(), payable: zeros(),
    stockUsed: zeros(), revenue: zeros(), otherIncome: zeros(), stockOpen: zeros(), purchases: zeros(), stockClose: zeros(), cogs: zeros(),
    opex: zeros(), vatCost: zeros(), profit: zeros(), nonDocs: zeros(), nonGroups: zeros(), profitTax: zeros(), vatOut: zeros(), vatIn: zeros(),
    vatNotDeductible: zeros(), vatDeduction: zeros(), vatDirect: zeros(), vatPayable: zeros(), incomeDetail: {}, expenseDetail: {}, cashFlag,
  };
  const fundFlow: Record<string, Series> = {};
  for (const name of fundNames) fundFlow[name] = zeros();
  const recvFlow = zeros();
  const payFlow = zeros();
  for (const g of groups) {
    if (!g.name) continue;
    (g.income ? result.incomeDetail : result.expenseDetail)[g.name] = zeros();
  }

  for (const { entry, index } of rows) {
    const month = m(entry);
    if (month < 0) continue;
    const group = entry.group ? byName.get(entry.group) : undefined;
    const kind = group?.kind ?? "";
    const inn = amount(entry.in);
    const out = amount(entry.out);
    const vat = direct ? 0 : amount(entry.vat);
    const signedVatOut = (out > 0 ? vat : 0) - (inn > 0 ? vat : 0); // positive for money out
    const isCost = kind === KIND.purchase || kind === KIND.expense;
    /** Costs and asset purchases: both carry input VAT. */
    const isBuy = isCost || kind === KIND.asset;
    const onDebt = entry.fund === FUND_DEBT;
    const moneyFund = entry.fund && !onDebt;

    if (moneyFund) {
      result.totalIn[month] += inn;
      result.totalOut[month] += out;
      if (entry.fund! in fundFlow) fundFlow[entry.fund!][month] += inn - out;
    }
    if (onDebt && (kind === KIND.revenue || kind === KIND.otherIncome)) recvFlow[month] += inn - out;
    if (kind === KIND.collect) recvFlow[month] -= inn - out;
    if (onDebt && isBuy) payFlow[month] += out - inn;
    if (kind === KIND.payDebt) payFlow[month] -= out - inn;

    const deductibleVat =
      isBuy && vat > 0 && entry.docType === DOC.invoice && entry.invoice && !cashFlag[index] ? (out > 0 ? vat : -vat) : 0;
    const netIncome = inn - out + signedVatOut; // money in minus money out, VAT taken out
    if (kind === KIND.revenue) result.revenue[month] += netIncome;
    if (kind === KIND.otherIncome) result.otherIncome[month] += netIncome;
    if (kind === KIND.purchase) result.purchases[month] += out - inn - deductibleVat;
    if (kind === KIND.expense) result.opex[month] += out - inn - deductibleVat;
    if (kind === KIND.revenue || kind === KIND.otherIncome) result.vatOut[month] += -signedVatOut;
    result.vatIn[month] += deductibleVat;
    if (isBuy) result.vatNotDeductible[month] += signedVatOut - deductibleVat;
    if (isCost && group?.deductible && (!entry.docType || entry.docType === DOC.none || (entry.docType === DOC.invoice && !entry.invoice) || cashFlag[index])) {
      result.nonDocs[month] += out - inn;
    }
    if (group && entry.group) {
      if (group.income) result.incomeDetail[entry.group][month] += netIncome;
      else result.expenseDetail[entry.group][month] += out - inn - deductibleVat;
    }
  }

  // Funds, receivable and payable at the end of each month.
  const funds = fundNamesOf(spec, cfg).filter(Boolean);
  funds.forEach((name) => {
    const flow = cumulative(fundFlow[name]);
    result.fundEnd[name] = flow.map((value) => value + (cfg.openFunds[name] ?? 0));
  });
  result.totalMoney = zeros().map((_, i) => funds.reduce((sum, name) => sum + result.fundEnd[name][i], 0));
  result.net = result.totalIn.map((value, i) => value - result.totalOut[i]);
  result.receivable = cumulative(recvFlow).map((value) => value + cfg.openReceivable);
  result.payable = cumulative(payFlow).map((value) => value + cfg.openPayable);

  // Stock: a month left blank keeps the previous month's figure.
  let stock = cfg.openStock;
  for (let i = 0; i < 12; i++) {
    result.stockOpen[i] = stock;
    const typed = cfg.stock?.[i];
    if (typed !== null && typed !== undefined) stock = typed;
    result.stockUsed[i] = stock;
    result.stockClose[i] = stock;
    result.cogs[i] = result.stockOpen[i] + result.purchases[i] - result.stockClose[i];
  }

  for (let i = 0; i < 12; i++) {
    if (direct) {
      result.vatDirect[i] = roundAway(
        groups.filter((g) => g.income && g.kind === KIND.revenue && g.name).reduce((sum, g) => sum + (g.vatRate ?? 0) * result.incomeDetail[g.name][i], 0),
      );
    }
    result.vatCost[i] = direct ? result.vatDirect[i] : 0;
    result.profit[i] = result.revenue[i] + result.otherIncome[i] - result.cogs[i] - result.opex[i] - result.vatCost[i];
    result.nonGroups[i] = groups
      .filter((g) => !g.income && g.name && !g.deductible && (g.kind === KIND.expense || g.kind === KIND.purchase))
      .reduce((sum, g) => sum + result.expenseDetail[g.name][i], 0);
    result.profitTax[i] = result.profit[i] + result.nonDocs[i] + result.nonGroups[i];
    if (direct) {
      result.vatOut[i] = 0;
      result.vatIn[i] = 0;
      result.vatNotDeductible[i] = 0;
    }
    result.vatDeduction[i] = result.vatOut[i] - result.vatIn[i];
    result.vatPayable[i] = direct ? result.vatDirect[i] : result.vatDeduction[i];
  }
  return result;
}

const sum = (series: Series) => series.reduce((a, b) => a + b, 0);

export type Mismatch = { sheet: string; address: string; expected: number; actual: number | string };

/** Compares the Summary sheet (12 months and the year) with the model. Returns every difference. */
export function compareSummary(spec: LedgerSpec, cfg: Config, calc: ExcelJS.Workbook, expected: Model): Mismatch[] {
  const L = ledgerLayout(spec);
  const R = L.summary;
  const ws = calc.getWorksheet(SHEETS.summary)!;
  const columns = ["B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M"];
  const mismatches: Mismatch[] = [];
  const check = (row: number, series: Series, year: number) => {
    columns.forEach((column, i) => {
      const actual = num(ws, `${column}${row}`);
      if (Number.isNaN(actual) || Math.abs(actual - series[i]) > 0.5) mismatches.push({ sheet: SHEETS.summary, address: `${column}${row}`, expected: series[i], actual: valueAt(ws, `${column}${row}`) });
    });
    const actual = num(ws, `N${row}`);
    if (Number.isNaN(actual) || Math.abs(actual - year) > 0.5) mismatches.push({ sheet: SHEETS.summary, address: `N${row}`, expected: year, actual: valueAt(ws, `N${row}`) });
  };
  const last = (series: Series) => series[11];
  check(R.totalIn, expected.totalIn, sum(expected.totalIn));
  check(R.totalOut, expected.totalOut, sum(expected.totalOut));
  check(R.net, expected.net, sum(expected.net));
  const funds = fundNamesOf(spec, cfg);
  L.setup.fundRows.forEach((_, i) => {
    if (funds[i]) check(R.fundFirst + i, expected.fundEnd[funds[i]], last(expected.fundEnd[funds[i]]));
  });
  check(R.totalMoney, expected.totalMoney, last(expected.totalMoney));
  check(R.receivable, expected.receivable, last(expected.receivable));
  check(R.payable, expected.payable, last(expected.payable));
  check(R.stockUsed, expected.stockUsed, last(expected.stockUsed));
  check(R.revenue, expected.revenue, sum(expected.revenue));
  check(R.otherIncome, expected.otherIncome, sum(expected.otherIncome));
  check(R.stockOpen, expected.stockOpen, expected.stockOpen[0]);
  check(R.purchases, expected.purchases, sum(expected.purchases));
  check(R.stockClose, expected.stockClose, last(expected.stockClose));
  check(R.cogs, expected.cogs, sum(expected.cogs));
  check(R.opex, expected.opex, sum(expected.opex));
  check(R.vatCost, expected.vatCost, sum(expected.vatCost));
  check(R.profit, expected.profit, sum(expected.profit));
  check(R.nonDocs, expected.nonDocs, sum(expected.nonDocs));
  check(R.nonGroups, expected.nonGroups, sum(expected.nonGroups));
  check(R.profitTax, expected.profitTax, sum(expected.profitTax));
  check(R.vatOut, expected.vatOut, sum(expected.vatOut));
  check(R.vatIn, expected.vatIn, sum(expected.vatIn));
  check(R.vatNotDeductible, expected.vatNotDeductible, sum(expected.vatNotDeductible));
  check(R.vatDeduction, expected.vatDeduction, sum(expected.vatDeduction));
  check(R.vatDirect, expected.vatDirect, sum(expected.vatDirect));
  check(R.vatPayable, expected.vatPayable, sum(expected.vatPayable));

  const groups = effectiveGroups(spec, cfg);
  const incomeCount = spec.income_groups.length;
  groups.forEach((group, index) => {
    if (!group.name) return;
    if (index < incomeCount) {
      const series = expected.incomeDetail[group.name];
      check(R.incomeDetailFirst + index, series, sum(series));
    } else {
      const series = expected.expenseDetail[group.name];
      check(R.expenseDetailFirst + (index - incomeCount), series, sum(series));
    }
  });
  return mismatches;
}

/** The two texts the journal shows for one entry row: what must be fixed and what to look at again. */
export function rowTexts(calc: ExcelJS.Workbook, spec: LedgerSpec, index: number): { fix: string; review: string; kind: string; balance: number | string } {
  const L = ledgerLayout(spec);
  const ws = calc.getWorksheet(SHEETS.journal)!;
  const row = L.journal.first + index;
  return {
    fix: String(valueAt(ws, `${JC.fix}${row}`)),
    review: String(valueAt(ws, `${JC.review}${row}`)),
    kind: String(valueAt(ws, `${JC.kind}${row}`)),
    balance: valueAt(ws, `${JC.balance}${row}`),
  };
}

export async function buildAndRecalculate(spec: LedgerSpec, cfg: Config, entries: (Entry | null)[]): Promise<ExcelJS.Workbook> {
  const workbook = buildLedgerWorkbook(spec, cfg.year);
  fillWorkbook(workbook, spec, cfg, entries);
  return recalculate(workbook);
}

// ---------------------------------------------------------------------------------------------
// Debts sheet: one row per person, in the order the names first appear.
// ---------------------------------------------------------------------------------------------

export type PartnerRow = { name: string; sold: number; paid: number; bought: number; repaid: number };

const emptyPartner = (name: string): PartnerRow => ({ name, sold: 0, paid: 0, bought: 0, repaid: 0 });

export function partnerBalances(spec: LedgerSpec, cfg: Config, entries: (Entry | null)[]): { list: PartnerRow[]; blank: PartnerRow } {
  const byName = new Map(effectiveGroups(spec, cfg).filter((g) => g.name).map((g) => [g.name, g]));
  const list: PartnerRow[] = [];
  const index = new Map<string, PartnerRow>();
  const blank = emptyPartner("");
  for (const entry of entries) {
    if (!entry) continue;
    const hasAmount = (entry.in !== undefined && entry.in !== "") || (entry.out !== undefined && entry.out !== "");
    if (!hasAmount) continue;
    const kind = (entry.group ? byName.get(entry.group)?.kind : "") ?? "";
    const inn = typeof entry.in === "number" ? entry.in : 0;
    const out = typeof entry.out === "number" ? entry.out : 0;
    const onDebt = entry.fund === FUND_DEBT;
    // Only rows that touch a debt count: a credit sale or purchase, a payment of a debt, a deposit.
    if (!(onDebt || kind === KIND.collect || kind === KIND.payDebt)) continue;
    let row = blank;
    if (entry.partner) {
      const key = entry.partner.toLowerCase();
      let found = index.get(key);
      if (!found) {
        found = emptyPartner(entry.partner);
        index.set(key, found);
        list.push(found);
      }
      row = found;
    }
    if (onDebt && (kind === KIND.revenue || kind === KIND.otherIncome)) row.sold += inn - out;
    if (kind === KIND.collect) row.paid += inn - out;
    if (onDebt && (kind === KIND.purchase || kind === KIND.expense || kind === KIND.asset)) row.bought += out - inn;
    if (kind === KIND.payDebt) row.repaid += out - inn;
  }
  return { list, blank };
}

/** Compares the Debts sheet with the model. Returns every difference. */
export function compareDebts(spec: LedgerSpec, calc: ExcelJS.Workbook, expected: { list: PartnerRow[]; blank: PartnerRow }): Mismatch[] {
  const D = ledgerLayout(spec).debts;
  const ws = calc.getWorksheet(SHEETS.debts)!;
  const mismatches: Mismatch[] = [];
  const same = (address: string, want: number) => {
    const got = num(ws, address);
    if (Number.isNaN(got) || Math.abs(got - want) > 0.5) mismatches.push({ sheet: SHEETS.debts, address, expected: want, actual: valueAt(ws, address) });
  };
  const figures = (row: PartnerRow) => [row.sold, row.paid, row.sold - row.paid, row.bought, row.repaid, row.bought - row.repaid];
  expected.list.slice(0, 300).forEach((person, i) => {
    const row = D.first + i;
    const name = valueAt(ws, `B${row}`);
    if (String(name) !== person.name) mismatches.push({ sheet: SHEETS.debts, address: `B${row}`, expected: Number.NaN, actual: `${name} (đúng ra: ${person.name})` });
    figures(person).forEach((value, c) => same(`${String.fromCharCode(67 + c)}${row}`, value));
  });
  const shown = expected.list.slice(0, 300);
  const total = shown.reduce((a, p) => [a[0] + p.sold, a[1] + p.paid, a[2] + p.bought, a[3] + p.repaid], [0, 0, 0, 0]);
  figures({ name: "", sold: total[0], paid: total[1], bought: total[2], repaid: total[3] }).forEach((value, c) => same(`${String.fromCharCode(67 + c)}${D.total}`, value));
  figures(expected.blank).forEach((value, c) => same(`${String.fromCharCode(67 + c)}${D.blank}`, value));
  return mismatches;
}
