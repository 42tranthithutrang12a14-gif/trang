import type ExcelJS from "exceljs";
import { NO, SHEETS, YES, buildLedgerWorkbook, ledgerLayout } from "@/lib/so-ke-toan";
import { toEngine, type Book } from "./book";
import type { LedgerSpec } from "./common";
import { fundSlots, type EngineConfig, type EngineEntry } from "./engine";

// Server side: puts what the user typed in the app into the full Excel workbook.

function toDate(value: EngineEntry["date"]): ExcelJS.CellValue {
  if (typeof value === "string") {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (match) return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  }
  return value ?? null;
}

export type FillExtras = { company?: string; /** Name typed in the debt look-up box of the Check sheet. */ lookup?: string };

/** Writes the setup, the stock counts and the journal rows into a freshly built workbook. */
export function fillWorkbook(workbook: ExcelJS.Workbook, spec: LedgerSpec, cfg: EngineConfig, entries: (EngineEntry | null)[], extras: FillExtras = {}) {
  const L = ledgerLayout(spec);
  const setup = workbook.getWorksheet(SHEETS.setup)!;
  setup.getCell(L.setup.year).value = cfg.year;
  setup.getCell(L.setup.vatMethod).value = cfg.method;
  if (extras.company) setup.getCell(L.setup.company).value = extras.company;
  const funds = fundSlots(spec, cfg);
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
    if (edit.reduce20 !== undefined) setup.getCell(row, 4).value = edit.reduce20 ? YES : NO;
  }

  const summary = workbook.getWorksheet(SHEETS.summary)!;
  (cfg.stock ?? []).forEach((value, month) => {
    if (value !== null && value !== undefined) summary.getCell(L.summary.stockInput, month + 2).value = value;
  });

  const check = workbook.getWorksheet(SHEETS.check)!;
  funds.forEach((name, i) => {
    if (name && cfg.actual && name in cfg.actual) check.getCell(L.check.fundFirst + i, 3).value = cfg.actual[name];
  });
  if (extras.lookup) check.getCell(L.check.lookupName, 2).value = extras.lookup;

  const journal = workbook.getWorksheet(SHEETS.journal)!;
  entries.forEach((entry, i) => {
    if (!entry) return;
    const row = L.journal.first + i;
    if (row > L.journal.last) return;
    const cells: [number, ExcelJS.CellValue | undefined][] = [
      [1, toDate(entry.date)],
      [2, entry.doc],
      [3, entry.content],
      [4, entry.group ?? undefined],
      [5, entry.in],
      [6, entry.out],
      [7, entry.vat],
      [8, entry.fund ?? undefined],
      [9, entry.docType],
      [10, entry.invoice],
      [11, entry.partner],
      [12, entry.note],
    ];
    for (const [column, value] of cells) {
      if (value !== null && value !== undefined && value !== "") journal.getCell(row, column).value = value;
    }
  });
}

/** The full workbook with the user's book already in it. */
export function buildBookWorkbook(spec: LedgerSpec, book: Book): ExcelJS.Workbook {
  const workbook = buildLedgerWorkbook(spec, book.year);
  const { config, entries } = toEngine(book);
  fillWorkbook(workbook, spec, config, entries, { company: book.company });
  return workbook;
}
