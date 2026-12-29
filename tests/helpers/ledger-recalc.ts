import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import ExcelJS from "exceljs";
import { JC, SHEETS, buildLedgerWorkbook, ledgerLayout, type LedgerSpec } from "@/lib/so-ke-toan";
import { fillWorkbook as fillWorkbookInSrc } from "@/lib/so-thu-chi/workbook";
import {
  computeBook,
  effectiveGroups,
  fundSlots,
  type EffectiveGroup,
  type EngineConfig,
  type EngineEntry,
  type GroupEdit,
  type PartnerRow,
  type Summary,
} from "@/lib/so-thu-chi/engine";

/** Helpers for the tests that fill the workbook, let LibreOffice recalculate it and compare with a model written here. */

export const HAS_LIBREOFFICE = spawnSync("soffice", ["--version"]).status === 0;

export const day = (d: number, m: number, y = 2026) => new Date(Date.UTC(y, m - 1, d));

export type Entry = EngineEntry;
export type Config = EngineConfig;
export type { GroupEdit, EffectiveGroup, PartnerRow };
export { effectiveGroups, fundSlots };

export function fundNamesOf(spec: LedgerSpec, cfg: Config): string[] {
  return fundSlots(spec, cfg);
}

/** Writes the setup, the stock inputs and the journal entries into a freshly built workbook (the same code the app's Excel export uses). */
export function fillWorkbook(workbook: ExcelJS.Workbook, spec: LedgerSpec, cfg: Config, entries: (Entry | null)[]) {
  fillWorkbookInSrc(workbook, spec, cfg, entries, { lookup: cfg.lookup });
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
// The model is the app's engine (src/lib/so-thu-chi/engine.ts): LibreOffice calculates the workbook formulas,
// the engine calculates the same books from the entries, and the tests compare the two.
// ---------------------------------------------------------------------------------------------

export type Model = Summary & { cashFlag: boolean[] };

export function model(spec: LedgerSpec, cfg: Config, entries: (Entry | null)[]): Model {
  const computed = computeBook(spec, cfg, entries);
  return { ...computed.summary, cashFlag: computed.rows.map((row) => row.cashFlag) };
}

const sum = (series: Series) => series.reduce((a, b) => a + b, 0);

type Series = number[];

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

export function partnerBalances(spec: LedgerSpec, cfg: Config, entries: (Entry | null)[]): { list: PartnerRow[]; blank: PartnerRow } {
  return computeBook(spec, cfg, entries).partners;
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
