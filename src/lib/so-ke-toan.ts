import ExcelJS from "exceljs";
import type { Reviewable } from "@/lib/bat-dau";

/** What a group does to the books. The formulas read this word, so the spelling must match the Setup sheet. */
export const KIND = {
  revenue: "Doanh thu",
  otherIncome: "Thu khác",
  collect: "Khách trả nợ / đặt cọc",
  capital: "Vốn / vay / nội bộ",
  purchase: "Mua hàng",
  expense: "Chi phí",
  asset: "Mua tài sản",
  payDebt: "Trả nợ / đặt cọc cho NCC",
  nonExpense: "Không tính chi phí",
} as const;
/** What each kind does, in plain words. Shown next to the group list on the tools page. */
export const KIND_EFFECT: Record<string, string> = {
  [KIND.revenue]: "tính vào doanh thu và thuế GTGT đầu ra",
  [KIND.otherIncome]: "tính vào thu nhập khác",
  [KIND.collect]: "giảm số khách còn nợ, không phải doanh thu",
  [KIND.capital]: "chỉ làm tiền đổi chỗ, không vào lãi lỗ",
  [KIND.purchase]: "đi qua hàng tồn kho, thành giá vốn",
  [KIND.expense]: "tính vào chi phí",
  [KIND.asset]: "có thuế GTGT đầu vào, không vào lãi lỗ (chưa tính khấu hao)",
  [KIND.payDebt]: "giảm số công ty còn nợ, không phải chi phí",
  [KIND.nonExpense]: "không vào lãi lỗ",
};
export const INCOME_KINDS: string[] = [KIND.revenue, KIND.otherIncome, KIND.collect, KIND.capital];
export const EXPENSE_KINDS: string[] = [KIND.purchase, KIND.expense, KIND.asset, KIND.payDebt, KIND.nonExpense];

export const FUND_CASH = "Tiền mặt";
export const FUND_BANK = "Ngân hàng";
/** Not a money fund: the sale or purchase is recorded but nothing was received or paid yet. */
export const FUND_DEBT = "Ghi nợ";
/** The two groups that form a transfer between funds. The Check sheet compares their totals. */
export const TRANSFER_OUT_GROUP = "Chuyển tiền nội bộ đi";
export const TRANSFER_IN_GROUP = "Nhận tiền chuyển nội bộ";
/** Rows of the journal. From this many rows on, the Check sheet tells the user to plan for a new file. */
export const JOURNAL_ROWS_WARN = 2700;
export const DOC = { invoice: "Hóa đơn", list: "Bảng kê thu mua", other: "Chứng từ khác", none: "Không có" } as const;
export const VAT_DEDUCTION = "Khấu trừ";
export const VAT_DIRECT = "Trực tiếp";
export const YES = "Có";
export const NO = "Không";
/** Purchases from this amount (VAT included) need a non-cash payment record (Decree 320/2025 Art. 9; Decree 181/2025 Art. 26). */
export const CASH_LIMIT = 5_000_000;
export const DEFAULT_VAT_RATES = [0, 0.05, 0.08, 0.1];

export type LedgerGroup = {
  name: string;
  kind: string;
  /** Expense groups only. false = never deductible for CIT (fines, charity, owner's pay). Default true. */
  deductible?: boolean;
  /** Revenue groups only: VAT rate under the direct method. */
  vat_direct_rate?: number;
  /** Revenue groups only: CIT rate as a percentage of revenue. */
  cit_rate?: number;
  example: string;
};

export type LedgerExample = {
  day: number;
  month: number;
  doc: string;
  content: string;
  group: string;
  money_in: number | null;
  money_out: number | null;
  vat: number | null;
  fund: string;
  doc_type: string;
  invoice: string;
  partner: string;
  note: string;
};

/** One way to record a real-life event. A group that is not in the Setup list (e.g. "Chưa ghi được") means the event has no row in the journal; side "–" then. */
export type Situation = { when: string; group: string; side: "Thu" | "Chi" | "–"; fund: string; note: string };
export type SituationFamily = { id: string; title: string; intro: string; items: Situation[] };

export type FormColumn = { label: string; group?: string; kind: "date" | "text" | "money"; total?: boolean };

/** A book in the official template (e.g. S1-DNSN), left blank for the user to fill in. */
export type FormSpec = {
  code: string;
  sheet: string;
  title: string;
  subtitle: string;
  balances: boolean;
  columns: FormColumn[];
};

/** Calculator for CIT as a percentage of revenue, one row per rate group. */
export type CitRateSheet = {
  sheet: string;
  title: string;
  intro: string[];
  rates: { group: string; rate: number }[];
  source: string;
};

/** Monthly PIT withholding calculator for resident employees (progressive brackets). */
export type PitSheet = {
  sheet: string;
  title: string;
  intro: string[];
  self_deduction: number;
  dependant_deduction: number;
  brackets: { upto: number | null; rate: number }[];
  rows: number;
  source: string;
};

/** Builds an Excel expression for progressive tax on `cell`, using the quick-deduction form. */
export function progressiveTaxFormula(cell: string, brackets: PitSheet["brackets"]): string {
  let deduction = 0;
  let previousRate = 0;
  let previousLimit = 0;
  const parts = brackets.map(({ upto, rate }) => {
    deduction += previousLimit * (rate - previousRate);
    previousRate = rate;
    previousLimit = upto ?? previousLimit;
    const expr = `${cell}*${rate}-${Math.round(deduction)}`;
    return { upto, expr };
  });
  let formulaText = parts[parts.length - 1].expr;
  for (let i = parts.length - 2; i >= 0; i--) {
    formulaText = `IF(${cell}<=${parts[i].upto},${parts[i].expr},${formulaText})`;
  }
  return formulaText;
}


export type LedgerSpec = Reviewable & {
  updated_at: string;
  title: string;
  summary: string;
  file_name: string;
  notice: string;
  how_to_use: string[];
  /** How to keep the books: no law in here. */
  notes: string[];
  /** Notes about tax, insurance and pay. Each names its source in brackets. They stay drafts until a reviewer signs them off. */
  legal_notes: string[];
  sheets: { name: string; desc: string }[];
  /** Default fund names. The first one is the cash fund. */
  funds: string[];
  /** A group with an empty name is a spare slot that already carries its kind. */
  income_groups: LedgerGroup[];
  expense_groups: LedgerGroup[];
  examples: LedgerExample[];
  situations: SituationFamily[];
  forms: FormSpec[];
  form_issue_line: string;
  form_rows: number;
  cit_rate_sheet: CitRateSheet;
  pit_sheet: PitSheet;
};

export const SHEETS = {
  guide: "Hướng dẫn",
  howto: "Ghi thế nào",
  setup: "Thiết lập",
  journal: "Nhật ký thu chi",
  check: "Kiểm tra",
  summary: "Tổng hợp",
  debts: "Công nợ",
} as const;

export const JOURNAL_HEADERS = [
  "Ngày",
  "Số chứng từ",
  "Nội dung",
  "Nhóm",
  "Thu (đồng)",
  "Chi (đồng)",
  "Trong đó thuế GTGT (đồng)",
  "Quỹ",
  "Chứng từ",
  "Số hóa đơn",
  "Khách hàng / Nhà cung cấp",
  "Ghi chú",
  "Dòng này được tính là (tự tra)",
  "Tồn quỹ sau dòng này (tự tính)",
  "Cần sửa (tự kiểm tra)",
  "Cần xem lại (tự kiểm tra)",
  "Thuế GTGT tách riêng",
  "Cờ tiền mặt từ ngưỡng",
  "Thuế GTGT được khấu trừ",
  "Chi chưa đủ điều kiện",
  "Số thứ tự người (cho trang Công nợ)",
  "Dòng công nợ (1 = có)",
] as const;

/** Journal column letters. A-L are typed by the user, M-P are shown, Q-V are hidden helpers. */
export const JC = {
  date: "A",
  doc: "B",
  content: "C",
  group: "D",
  money_in: "E",
  money_out: "F",
  vat: "G",
  fund: "H",
  doc_type: "I",
  invoice: "J",
  partner: "K",
  note: "L",
  kind: "M",
  balance: "N",
  fix: "O",
  review: "P",
  split: "Q",
  cash_flag: "R",
  vat_in: "S",
  weak: "T",
  partner_index: "U",
  debt_row: "V",
} as const;

const JOURNAL_INPUT_COLUMNS = 12;
const JOURNAL_VISIBLE_COLUMNS = 16;
const JOURNAL_WIDTHS = [12, 12, 32, 32, 15, 15, 14, 22, 17, 13, 22, 20, 20, 16, 38, 46, 14, 10, 14, 14, 12, 10];
/** People listed on the Debts sheet: one row each, in the order they first appear in the journal. */
export const DEBT_ROWS = 300;
export const JOURNAL_ROWS = 3000;
/** 3000 -> "3.000", the way the sheets write numbers in text. */
const vnNumber = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const MONTH_COLUMNS = ["B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M"];
const YEAR_COLUMN = "N";

const FONT = { name: "Arial", size: 10 };
const COLOR = {
  blue: "FF1565C0",
  grey: "FF757575",
  input: "FFFFF2CC",
  auto: "FFF2F2F2",
  section: "FFE3F2FD",
  alert: "FFFFC7CE",
  warn: "FFFFE0B2",
};
const MONEY = "#,##0";
const MONEY_DASH = '#,##0;-#,##0;"-"';
const DATE = "dd/mm/yyyy";

export function ledgerLayout(spec: LedgerSpec) {
  const incomeCount = spec.income_groups.length;
  const expenseCount = spec.expense_groups.length;
  const groupFirst = 28;
  const setup = {
    company: "B4",
    taxCode: "B5",
    year: "B6",
    vatMethod: "B7",
    fundHeader: 10,
    fundFirst: 11,
    /** Fixed "Ghi nợ" row, sitting between the named funds and the spare one. */
    debtRow: 14,
    fundLast: 15,
    fundRows: [11, 12, 13, 15],
    openStock: "B18",
    openReceivable: "B19",
    openPayable: "B20",
    cashLimit: "B23",
    vatRates: "B24:F24",
    groupHeader: groupFirst - 1,
    incomeFirst: groupFirst,
    incomeLast: groupFirst + incomeCount - 1,
    expenseFirst: groupFirst + incomeCount,
    expenseLast: groupFirst + incomeCount + expenseCount - 1,
  };
  const journal = { header: 4, first: 5, last: 5 + JOURNAL_ROWS - 1 };
  const incomeDetailFirst = 45;
  const incomeTotal = incomeDetailFirst + incomeCount;
  const expenseDetailFirst = incomeTotal + 3;
  const summary = {
    header: 4,
    bounds: 3,
    totalIn: 6,
    totalOut: 7,
    net: 8,
    fundFirst: 9,
    totalMoney: 13,
    receivable: 16,
    payable: 17,
    stockInput: 18,
    stockUsed: 19,
    revenue: 22,
    otherIncome: 23,
    stockOpen: 24,
    purchases: 25,
    stockClose: 26,
    cogs: 27,
    opex: 28,
    vatCost: 29,
    profit: 30,
    nonDocs: 31,
    nonGroups: 32,
    profitTax: 33,
    vatMethod: 36,
    vatOut: 37,
    vatIn: 38,
    vatNotDeductible: 39,
    vatDeduction: 40,
    vatDirect: 41,
    vatPayable: 42,
    incomeDetailFirst,
    incomeDetailLast: incomeTotal - 1,
    incomeTotal,
    expenseDetailFirst,
    expenseDetailLast: expenseDetailFirst + expenseCount - 1,
    expenseTotal: expenseDetailFirst + expenseCount,
  };
  const check = {
    status: "B3",
    header: 6,
    errors: 7,
    warnings: 8,
    setupIssues: 9,
    noStock: 10,
    fundDiff: 11,
    transferGap: 12,
    rowsUsed: 13,
    reconcileHeader: 15,
    fundFirst: 16,
    lookupSection: 23,
    lookupName: 24,
    custSales: 25,
    custPaid: 26,
    custBalance: 27,
    supBought: 28,
    supPaid: 29,
    supBalance: 30,
    lookupNote: 31,
  };
  const debts = {
    /** Warning line, shown only when there are more people than rows. */
    warning: 4,
    total: 5,
    blank: 6,
    all: 7,
    diff: 8,
    header: 9,
    first: 10,
    last: 10 + DEBT_ROWS - 1,
  };
  return { setup, journal, summary, check, debts };
}

type Sheet = ExcelJS.Worksheet;

const solid = (argb: string): ExcelJS.Fill => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
const quoted = (sheet: string) => `'${sheet}'`;
/** No cached result on purpose: Excel and LibreOffice then calculate every formula when the file opens. */
const formula = (text: string): ExcelJS.CellFormulaValue => ({ formula: text });
const unlock = (cell: ExcelJS.Cell) => {
  cell.protection = { locked: false };
};
const PROTECT_OPTIONS = { formatColumns: true, formatRows: true, autoFilter: true } as const;

function lock(ws: Sheet) {
  // The promise body runs synchronously, so the protection is already set when this returns.
  void ws.protect("", { ...PROTECT_OPTIONS });
}

function setColumns(ws: Sheet, widths: number[], formats: Record<number, string> = {}) {
  widths.forEach((width, i) => {
    const column = ws.getColumn(i + 1);
    column.width = width;
    column.font = FONT;
    column.alignment = { vertical: "top", wrapText: false };
    if (formats[i + 1]) column.numFmt = formats[i + 1];
  });
}

function titleCell(ws: Sheet, address: string, text: string) {
  const cell = ws.getCell(address);
  cell.value = text;
  cell.font = { ...FONT, size: 14, bold: true };
}

function headerCell(cell: ExcelJS.Cell, text: string, argb: string) {
  cell.value = text;
  cell.font = { ...FONT, bold: true, color: { argb: "FFFFFFFF" } };
  cell.fill = solid(argb);
  cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
}

function sectionRow(ws: Sheet, row: number, text: string, lastColumn: number) {
  for (let col = 1; col <= lastColumn; col++) {
    const cell = ws.getCell(row, col);
    cell.fill = solid(COLOR.section);
    cell.font = { ...FONT, bold: true };
  }
  ws.getCell(row, 1).value = text;
}

function addValidation(ws: Sheet, range: string, validation: ExcelJS.DataValidation) {
  // exceljs supports range addresses here at runtime, but its typings do not expose the collection.
  (ws as unknown as { dataValidations: { add(address: string, v: ExcelJS.DataValidation): void } }).dataValidations.add(
    range,
    validation,
  );
}

function fillRule(formulaText: string, priority: number, argb: string): ExcelJS.ConditionalFormattingRule {
  return {
    type: "expression",
    priority,
    formulae: [formulaText],
    style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb } } },
  };
}

function note(ws: Sheet, row: number, text: string, lastColumn: number, height = 28) {
  ws.mergeCells(row, 1, row, lastColumn);
  const cell = ws.getCell(row, 1);
  cell.value = text;
  cell.alignment = { vertical: "top", wrapText: true };
  ws.getRow(row).height = height;
}

function buildSetup(ws: Sheet, spec: LedgerSpec, year: number) {
  const { setup } = ledgerLayout(spec);
  setColumns(ws, [44, 20, 26, 18, 16, 16, 62]);
  titleCell(ws, "A1", "THIẾT LẬP");
  ws.getCell("A2").value = "Ô nền vàng là ô bạn gõ vào. Các trang khác lấy số từ trang này. Gõ xong phần này rồi mới ghi Nhật ký thu chi.";

  const input = (cell: ExcelJS.Cell, value: ExcelJS.CellValue, numFmt?: string) => {
    cell.value = value;
    cell.fill = solid(COLOR.input);
    cell.alignment = { horizontal: "left", vertical: "top" };
    if (numFmt) cell.numFmt = numFmt;
    unlock(cell);
  };
  const label = (row: number, text: string) => {
    const cell = ws.getCell(`A${row}`);
    cell.value = text;
    cell.alignment = { vertical: "top", wrapText: true };
    if (text.length > 44) ws.getRow(row).height = 28;
  };

  label(4, "Tên công ty");
  input(ws.getCell(setup.company), "", "@");
  label(5, "Mã số thuế");
  input(ws.getCell(setup.taxCode), "", "@");
  label(6, "Năm ghi sổ");
  input(ws.getCell(setup.year), year, "0");
  label(7, "Cách tính thuế GTGT");
  input(ws.getCell(setup.vatMethod), VAT_DEDUCTION);
  ws.mergeCells("B4:D4");
  ws.mergeCells("B5:D5");
  ws.mergeCells("C7:G7");
  ws.getCell("C7").value =
    "Khấu trừ: doanh thu năm từ 1 tỷ đồng trở lên, có thuế GTGT trên hóa đơn. Trực tiếp: doanh thu dưới 1 tỷ, tính theo tỷ lệ % trên doanh thu, trừ khi công ty chọn khấu trừ (Luật Thuế GTGT 48/2024 Điều 11, 12). Chưa chắc: xem việc \"Xác định cách tính và kỳ khai thuế GTGT\" ở trang Từ 0 - đến 1.";
  ws.getCell("C7").alignment = { vertical: "top", wrapText: true };
  ws.getRow(7).height = 54;

  addValidation(ws, setup.year, {
    type: "whole",
    operator: "between",
    formulae: [2000, 2100],
    allowBlank: false,
    showErrorMessage: true,
    errorTitle: "Năm ghi sổ",
    error: "Gõ năm bằng 4 chữ số, ví dụ 2026.",
  });
  addValidation(ws, setup.vatMethod, {
    type: "list",
    formulae: [`"${VAT_DEDUCTION},${VAT_DIRECT}"`],
    allowBlank: false,
    showErrorMessage: true,
    errorTitle: "Cách tính thuế GTGT",
    error: `Chọn ${VAT_DEDUCTION} hoặc ${VAT_DIRECT}.`,
  });

  sectionRow(ws, setup.fundHeader - 1, "QUỸ TIỀN (nơi tiền nằm) VÀ SỐ DƯ ĐẦU NĂM", 7);
  ["Tên quỹ", "Số dư đầu năm (đồng)", "Ghi chú"].forEach((text, i) => headerCell(ws.getCell(setup.fundHeader, i + 1), text, COLOR.blue));
  ws.mergeCells(setup.fundHeader, 3, setup.fundHeader, 7);
  setup.fundRows.forEach((row, i) => {
    input(ws.getCell(row, 1), spec.funds[i] ?? null);
    input(ws.getCell(row, 2), 0, MONEY);
    ws.mergeCells(row, 3, row, 7);
  });
  ws.getCell(setup.fundFirst, 3).value =
    "Quỹ số 1 luôn là tiền mặt. Các quỹ còn lại coi là thanh toán không dùng tiền mặt (chuyển khoản, ví điện tử...).";
  ws.getCell(setup.fundRows[2], 3).value = "Ví điện tử, ví của sàn thương mại điện tử, ứng dụng giao đồ ăn, máy POS... Đổi tên hoặc để trống nếu không dùng.";
  ws.getCell(setup.fundRows[3], 3).value = "Quỹ thêm nếu cần, ví dụ tài khoản ngân hàng thứ hai.";
  const debt = ws.getCell(setup.debtRow, 1);
  debt.value = FUND_DEBT;
  debt.fill = solid(COLOR.auto);
  ws.getCell(setup.debtRow, 2).fill = solid(COLOR.auto);
  ws.mergeCells(setup.debtRow, 3, setup.debtRow, 7);
  ws.getCell(setup.debtRow, 3).value =
    "Cố định, không sửa. Chọn \"Ghi nợ\" khi bán chịu (khách chưa trả tiền) hoặc mua chịu (công ty chưa trả tiền). Đây không phải quỹ tiền.";
  for (const row of [...setup.fundRows, setup.debtRow]) ws.getCell(row, 3).alignment = { vertical: "top", wrapText: true };
  addValidation(ws, `B${setup.fundFirst}:B${setup.fundLast}`, {
    type: "decimal",
    operator: "greaterThanOrEqual",
    formulae: [0],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Số dư",
    error: "Chỉ gõ số, không gõ chữ.",
  });

  sectionRow(ws, 17, "SỐ DƯ ĐẦU NĂM KHÁC (để trống hoặc 0 nếu công ty mới lập)", 7);
  const openings: [string, number][] = [
    ["Hàng tồn kho đầu năm (giá trị, đồng, chưa gồm thuế GTGT)", 18],
    ["Khách còn nợ công ty đầu năm (phải thu, đồng)", 19],
    ["Công ty còn nợ nhà cung cấp đầu năm (phải trả, đồng)", 20],
  ];
  for (const [text, row] of openings) {
    label(row, text);
    input(ws.getCell(row, 2), 0, MONEY);
  }
  addValidation(ws, "B18:B20", {
    type: "decimal",
    operator: "greaterThanOrEqual",
    formulae: [0],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Số dư",
    error: "Chỉ gõ số, không gõ chữ.",
  });

  sectionRow(ws, 22, "THÔNG SỐ THUẾ (chỉ sửa khi pháp luật đổi)", 7);
  label(23, "Chi từ số tiền này trở lên phải thanh toán không dùng tiền mặt (đồng)");
  input(ws.getCell(setup.cashLimit), CASH_LIMIT, MONEY);
  ws.getCell("C23").value = "Nghị định 320/2025 Điều 9; Nghị định 181/2025 Điều 26: từ 5 triệu đồng, đã gồm thuế GTGT.";
  label(24, "Các mức thuế suất GTGT thường gặp (để bắt lỗi gõ nhầm)");
  ["B", "C", "D", "E", "F"].forEach((column, i) => {
    const cell = ws.getCell(`${column}24`);
    input(cell, DEFAULT_VAT_RATES[i] ?? null, "0%");
  });
  ws.getCell("G24").value = "Chưa đối chiếu văn bản gốc. Sửa theo hóa đơn thực tế.";
  addValidation(ws, setup.vatRates, {
    type: "decimal",
    operator: "between",
    formulae: [0, 1],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Thuế suất",
    error: "Gõ phần trăm, ví dụ 10%.",
  });

  sectionRow(ws, setup.groupHeader - 1, "DANH MỤC NHÓM THU, NHÓM CHI (mỗi dòng Nhật ký phải chọn một nhóm)", 7);
  ["Tên nhóm", "Loại", "Kiểu (nhóm này làm gì)", "Được trừ khi tính thuế TNDN?", "Thuế GTGT trực tiếp", "Thuế TNDN theo % doanh thu", "Ví dụ"].forEach((text, i) => {
    headerCell(ws.getCell(setup.groupHeader, i + 1), text, i === 1 ? COLOR.grey : COLOR.blue);
  });
  ws.getRow(setup.groupHeader).height = 44;
  const rows = [
    ...spec.income_groups.map((group) => ({ type: "Thu", group })),
    ...spec.expense_groups.map((group) => ({ type: "Chi", group })),
  ];
  rows.forEach(({ type, group }, i) => {
    const row = setup.incomeFirst + i;
    input(ws.getCell(row, 1), group.name || null);
    const kind = ws.getCell(row, 2);
    kind.value = type;
    kind.fill = solid(COLOR.auto);
    input(ws.getCell(row, 3), group.kind || null);
    const expense = type === "Chi";
    const deductible = ws.getCell(row, 4);
    if (expense) input(deductible, group.deductible === false ? NO : YES);
    else deductible.fill = solid(COLOR.auto);
    deductible.alignment = { horizontal: "center" };
    const vatRate = ws.getCell(row, 5);
    const citRate = ws.getCell(row, 6);
    if (type === "Thu") {
      input(vatRate, group.vat_direct_rate ?? null, "0.0%");
      input(citRate, group.cit_rate ?? null, "0.0%");
    } else {
      vatRate.fill = solid(COLOR.auto);
      citRate.fill = solid(COLOR.auto);
    }
    input(ws.getCell(row, 7), group.example);
  });
  addValidation(ws, `C${setup.incomeFirst}:C${setup.incomeLast}`, {
    type: "list",
    formulae: [`"${INCOME_KINDS.join(",")}"`],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Kiểu nhóm thu",
    error: `Chọn một trong: ${INCOME_KINDS.join("; ")}.`,
  });
  addValidation(ws, `C${setup.expenseFirst}:C${setup.expenseLast}`, {
    type: "list",
    formulae: [`"${EXPENSE_KINDS.join(",")}"`],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Kiểu nhóm chi",
    error: `Chọn một trong: ${EXPENSE_KINDS.join("; ")}.`,
  });
  addValidation(ws, `D${setup.expenseFirst}:D${setup.expenseLast}`, {
    type: "list",
    formulae: [`"${YES},${NO}"`],
    allowBlank: false,
    showErrorMessage: true,
    errorTitle: "Được trừ khi tính thuế TNDN?",
    error: `Chọn ${YES} hoặc ${NO}.`,
  });
  addValidation(ws, `E${setup.incomeFirst}:F${setup.incomeLast}`, {
    type: "decimal",
    operator: "between",
    formulae: [0, 1],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Tỷ lệ",
    error: "Gõ phần trăm, ví dụ 1%.",
  });

  const hintRow = setup.expenseLast + 2;
  const hints = [
    "Thêm nhóm: gõ tên vào dòng trống, rồi chọn Kiểu. Dòng trống phần Thu đầu tiên đã có sẵn Kiểu \"Doanh thu\" (thêm tỷ lệ nếu cần).",
    "Kiểu quyết định nhóm được tính thế nào: Doanh thu và Thu khác tính vào lãi lỗ; Mua hàng đi qua hàng tồn kho; Chi phí tính vào lãi lỗ; Mua tài sản có thuế GTGT đầu vào như khi mua hàng nhưng không vào lãi lỗ; các Kiểu còn lại (vốn, vay, nội bộ, trả nợ, nộp thuế) không tính vào lãi lỗ.",
    "Không đổi tên hoặc xóa nhóm đã có dòng Nhật ký: các dòng đó sẽ báo \"Nhóm không có trong danh mục\" ở trang Kiểm tra.",
    "Cột Được trừ: chọn Không cho khoản chi luôn bị loại khi tính thuế TNDN (tiền phạt, từ thiện, lương của chủ doanh nghiệp là cá nhân).",
  ];
  hints.forEach((text, i) => note(ws, hintRow + i, text, 7, 30));
  lock(ws);
}


function buildJournal(ws: Sheet, spec: LedgerSpec) {
  const { setup, journal, check } = ledgerLayout(spec);
  const S = quoted(SHEETS.setup);
  const { first, last } = journal;
  const names = `${S}!$A$${setup.incomeFirst}:$A$${setup.expenseLast}`;
  const kinds = `${S}!$C$${setup.incomeFirst}:$C$${setup.expenseLast}`;
  const deductFlags = `${S}!$D$${setup.incomeFirst}:$D$${setup.expenseLast}`;
  const fundNames = `${S}!$A$${setup.fundFirst}:$A$${setup.fundLast}`;
  const fundOpen = `${S}!$B$${setup.fundFirst}:$B$${setup.fundLast}`;
  const cash = `${S}!$A$${setup.fundFirst}`;
  const method = `${S}!$B$7`;
  const limit = `${S}!$B$23`;
  const rates = `${S}!${setup.vatRates.replace(/([A-Z]+)(\d+)/g, "$$$1$$$2")}`;
  const yearCell = `${S}!$B$6`;
  const col = (letter: string) => `$${letter}$${first}:$${letter}$${last}`;

  setColumns(ws, JOURNAL_WIDTHS, { 1: DATE, 2: "@", 5: MONEY, 6: MONEY, 7: MONEY, 10: "@", 14: MONEY, 17: MONEY, 19: MONEY, 20: MONEY });
  ws.getColumn(3).alignment = { vertical: "top", wrapText: true };
  for (const letter of [JC.fix, JC.review]) ws.getColumn(letter).alignment = { vertical: "top", wrapText: true };

  titleCell(ws, "A1", "NHẬT KÝ THU CHI");
  ws.getCell("A2").value = formula(`'${SHEETS.check}'!${check.status}`);
  ws.getCell("A2").font = { ...FONT, bold: true };
  ws.getCell("A3").value =
    "Mỗi khoản thu hoặc chi ghi một dòng. Gõ vào các cột tiêu đề xanh. Cột tiêu đề xám tự tính, không gõ vào. Xem trang \"Ghi thế nào\" nếu chưa biết ghi việc này ra sao.";

  JOURNAL_HEADERS.slice(0, JOURNAL_VISIBLE_COLUMNS).forEach((text, i) => {
    headerCell(ws.getCell(journal.header, i + 1), text, i < JOURNAL_INPUT_COLUMNS ? COLOR.blue : COLOR.grey);
  });
  JOURNAL_HEADERS.slice(JOURNAL_VISIBLE_COLUMNS).forEach((text, i) => {
    headerCell(ws.getCell(journal.header, JOURNAL_VISIBLE_COLUMNS + i + 1), text, COLOR.grey);
  });
  ws.getRow(journal.header).height = 44;

  const K = KIND;
  /** Kinds that go to the profit and loss account as a cost. */
  const isCost = (m: string) => `OR(${m}="${K.purchase}",${m}="${K.expense}")`;
  /** Kinds that carry input VAT and need a document: costs and asset purchases. */
  const isBuy = (m: string) => `OR(${m}="${K.purchase}",${m}="${K.expense}",${m}="${K.asset}")`;
  for (let row = first; row <= last; row++) {
    const c = (letter: string) => `$${letter}${row}`;
    const A = c("A"), D = c("D"), E = c("E"), F = c("F"), G = c("G"), H = c("H"), I = c("I"), J = c("J"), K_ = c("K");
    const M = c("M"), N = c("N"), Q = c("Q"), R = c("R");
    const has = `OR(${E}<>"",${F}<>"")`;
    const set = (letter: string, text: string, fill = true) => {
      const cell = ws.getCell(`${letter}${row}`);
      cell.value = formula(text);
      if (fill) cell.fill = solid(COLOR.auto);
    };

    set("M", `IF(NOT(${has}),"",IF(${D}="","",IFERROR(INDEX(${kinds},MATCH(${D},${names},0))&"","")))`);
    set(
      "N",
      `IF(OR(NOT(${has}),${H}="",${H}="${FUND_DEBT}"),"",IFERROR(INDEX(${fundOpen},MATCH(${H},${fundNames},0))+SUMIFS($E$${first}:${E},$H$${first}:${H},${H})-SUMIFS($F$${first}:${F},$H$${first}:${H},${H}),""))`,
    );
    set("Q", `IF(NOT(${has}),0,IF(${method}="${VAT_DIRECT}",0,N(${G})))`, false);
    set("V", `IF(NOT(${has}),0,IF(OR(${H}="${FUND_DEBT}",${M}="${K.collect}",${M}="${K.payDebt}"),1,0))`, false);
    set("U", `IF(OR($V${row}=0,${K_}=""),"",IF(COUNTIFS($K$${first}:${K_},${K_},$V$${first}:$V${row},1)=1,MAX($U$${journal.header}:$U${row - 1})+1,""))`, false);
    set(
      "R",
      `IF(OR(NOT(${has}),${H}<>${cash},N(${F})=0),0,IF(N(${F})>=${limit},1,IF(${K_}="",0,IF(SUMIFS(${col("F")},${col("K")},${K_},${col("A")},${A},${col("H")},${cash})>=${limit},1,0))))`,
      false,
    );
    set("S", `IF(AND(${Q}>0,${isBuy(M)},${I}="${DOC.invoice}",${J}<>"",${R}=0),IF(N(${F})>0,${Q},-${Q}),0)`, false);
    set(
      "T",
      `IF(AND(${isCost(M)},IFERROR(INDEX(${deductFlags},MATCH(${D},${names},0))&"","")<>"${NO}",OR(${I}="",${I}="${DOC.none}",AND(${I}="${DOC.invoice}",${J}=""),${R}=1)),N(${F})-N(${E}),0)`,
      false,
    );

    const fixes = [
      `IF(NOT(ISNUMBER(${A})),"; Thiếu hoặc sai ngày (gõ ngày/tháng/năm)",IF(OR(${A}<DATE(${yearCell},1,1),${A}>=DATE(${yearCell}+1,1,1)),"; Ngày ngoài năm ghi sổ",""))`,
      `IF(${D}="","; Thiếu nhóm",IF(${M}="","; Nhóm không có trong danh mục hoặc chưa chọn Kiểu",""))`,
      `IF(${H}="","; Thiếu quỹ",IF(COUNTIF(${fundNames},${H})=0,"; Quỹ không có trong danh sách",""))`,
      `IF(AND(${E}<>"",${F}<>""),"; Vừa có Thu vừa có Chi: tách thành hai dòng","")`,
      `IF(OR(AND(${E}<>"",NOT(ISNUMBER(${E}))),AND(${F}<>"",NOT(ISNUMBER(${F}))),AND(${G}<>"",NOT(ISNUMBER(${G})))),"; Số tiền phải là số",IF(OR(N(${E})<0,N(${F})<0,N(${G})<0),"; Số tiền không được âm",""))`,
      `IF(AND(N(${G})>0,N(${G})>N(${E})+N(${F})),"; Thuế GTGT lớn hơn số tiền","")`,
      `IF(AND(${H}="${FUND_DEBT}",${M}<>""),IF(OR(${M}="${K.revenue}",${M}="${K.otherIncome}",${M}="${K.purchase}",${M}="${K.expense}",${M}="${K.asset}"),IF(${K_}="","; Ghi nợ cần ghi tên khách hàng hoặc nhà cung cấp",""),"; Ghi nợ chỉ dùng cho bán chịu (Doanh thu, Thu khác) hoặc mua chịu (Mua hàng, Chi phí, Mua tài sản)"),"")`,
      `IF(AND(ISNUMBER(${N}),N(${N})<0),"; Tồn quỹ âm: thiếu dòng thu hoặc ghi nhầm quỹ","")`,
      `IF(${J}<>"",IF(COUNTIFS(${col("J")},${J},${col("K")},"="&${K_},${col("E")},"="&${E},${col("F")},"="&${F})>1,"; Nghi nhập trùng (cùng số hóa đơn, người, số tiền)",""),"")`,
    ];
    ws.getCell(`O${row}`).value = formula(`IF(NOT(${has}),"",MID(${fixes.join("&")},3,500))`);

    const reviews = [
      `IF(AND(${R}=1,OR(${isBuy(M)},${M}="${K.payDebt}")),"; Chi tiền mặt từ ngưỡng ở trang Thiết lập (hoặc cộng các lần mua cùng người trong ngày): có thể không được tính vào chi phí, không được khấu trừ GTGT","")`,
      `IF(${isBuy(M)},IF(${I}="","; Chưa chọn loại chứng từ",IF(${I}="${DOC.none}","; Chi không có chứng từ: có thể không được tính vào chi phí",IF(AND(${I}="${DOC.invoice}",${J}=""),"; Thiếu số hóa đơn",""))),"")`,
      `IF(AND(${M}="${K.revenue}",${J}=""),"; Doanh thu chưa ghi số hóa đơn","")`,
      `IF(AND(N(${G})>0,${method}<>"${VAT_DIRECT}"),IF(SUMPRODUCT(--(ABS(N(${G})-ROUND((N(${E})+N(${F})-N(${G}))*${rates},0))<=1))=0,"; Thuế GTGT không khớp mức thuế suất thường gặp: kiểm tra lại số trên hóa đơn",""),"")`,
      `IF(AND(${method}="${VAT_DIRECT}",N(${G})>0),"; Tính GTGT trực tiếp: số thuế ghi ở cột này không được dùng","")`,
      `IF(AND(ISNUMBER(${A}),${A}<MAX($A$${journal.header}:$A${row - 1})),"; Ngày sớm hơn dòng trên: nên ghi theo thứ tự ngày","")`,
      `IF(AND(OR(${M}="${K.collect}",${M}="${K.payDebt}"),${K_}=""),"; Nên ghi tên khách hàng hoặc nhà cung cấp để theo dõi công nợ","")`,
    ];
    ws.getCell(`P${row}`).value = formula(`IF(NOT(${has}),"",MID(${reviews.join("&")},3,500))`);

    for (const letter of ["M", "N", "O", "P"]) ws.getCell(`${letter}${row}`).fill = solid(COLOR.auto);
    for (let colIndex = 1; colIndex <= JOURNAL_INPUT_COLUMNS; colIndex++) unlock(ws.getCell(row, colIndex));
  }

  addValidation(ws, `A${first}:A${last}`, {
    type: "date",
    operator: "greaterThan",
    formulae: [new Date(Date.UTC(2000, 0, 1))],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Ngày",
    error: "Gõ ngày theo dạng ngày/tháng/năm, ví dụ 05/01/2026.",
  });
  addValidation(ws, `D${first}:D${last}`, {
    type: "list",
    formulae: [names],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Nhóm",
    error: "Chọn nhóm trong danh sách. Muốn thêm nhóm, sang trang Thiết lập.",
  });
  addValidation(ws, `E${first}:G${last}`, {
    type: "decimal",
    operator: "greaterThanOrEqual",
    formulae: [0],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Số tiền",
    error: "Chỉ gõ số lớn hơn 0, không gõ chữ.",
  });
  addValidation(ws, `H${first}:H${last}`, {
    type: "list",
    formulae: [fundNames],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Quỹ",
    error: "Chọn quỹ trong danh sách. Muốn thêm quỹ, sang trang Thiết lập.",
  });
  addValidation(ws, `I${first}:I${last}`, {
    type: "list",
    formulae: [`"${Object.values(DOC).join(",")}"`],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Chứng từ",
    error: `Chọn một trong: ${Object.values(DOC).join("; ")}.`,
  });

  ws.addConditionalFormatting({ ref: `A${first}:P${last}`, rules: [fillRule(`LEN($O${first})>0`, 1, COLOR.alert)] });
  ws.addConditionalFormatting({ ref: `P${first}:P${last}`, rules: [fillRule(`LEN($P${first})>0`, 2, COLOR.warn)] });
  ws.addConditionalFormatting({ ref: `F${first}:F${last}`, rules: [fillRule(`$R${first}=1`, 3, COLOR.warn)] });

  for (const letter of [JC.split, JC.cash_flag, JC.vat_in, JC.weak, JC.partner_index, JC.debt_row]) ws.getColumn(letter).hidden = true;
  ws.views = [{ state: "frozen", ySplit: journal.header, xSplit: 0 }];
  ws.autoFilter = { from: { row: journal.header, column: 1 }, to: { row: last, column: JOURNAL_VISIBLE_COLUMNS } };
  ws.pageSetup = { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: `${journal.header}:${journal.header}` };
  lock(ws);
}


function buildCheck(ws: Sheet, spec: LedgerSpec) {
  const { setup, journal, check, summary } = ledgerLayout(spec);
  const S = quoted(SHEETS.setup);
  const J = quoted(SHEETS.journal);
  const T = quoted(SHEETS.summary);
  const rng = (letter: string) => `${J}!$${letter}$${journal.first}:$${letter}$${journal.last}`;
  const names = `${S}!$A$${setup.incomeFirst}:$A$${setup.expenseLast}`;
  const kinds = `${S}!$C$${setup.incomeFirst}:$C$${setup.expenseLast}`;
  const fundNames = `${S}!$A$${setup.fundFirst}:$A$${setup.fundLast}`;
  const method = `${S}!$B$7`;
  const incNames = `${S}!$A$${setup.incomeFirst}:$A$${setup.incomeLast}`;
  const incKinds = `${S}!$C$${setup.incomeFirst}:$C$${setup.incomeLast}`;
  const incRates = `${S}!$E$${setup.incomeFirst}:$E$${setup.incomeLast}`;
  const expNames = `${S}!$A$${setup.expenseFirst}:$A$${setup.expenseLast}`;
  const expKinds = `${S}!$C$${setup.expenseFirst}:$C$${setup.expenseLast}`;
  /** Named rows that carry a kind from the wrong block, e.g. an expense kind on an income group. */
  const wrongBlock = (blockNames: string, blockKinds: string, allowed: string[]) =>
    `SUMPRODUCT((${blockNames}<>"")*(${blockKinds}<>"")*${allowed.map((kind) => `(${blockKinds}<>"${kind}")`).join("*")})`;
  const groupRows = [...spec.income_groups, ...spec.expense_groups];
  const setupRowOf = (name: string) => {
    const index = groupRows.findIndex((group) => group.name === name);
    return index < 0 ? null : setup.incomeFirst + index;
  };
  const outRow = setupRowOf(TRANSFER_OUT_GROUP);
  const inRow = setupRowOf(TRANSFER_IN_GROUP);
  const groupTotal = (nameCell: string, value: string, other: string) =>
    `(SUMIFS(${rng(value)},${rng(JC.group)},${nameCell})-SUMIFS(${rng(other)},${rng(JC.group)},${nameCell}))`;
  const transferGapFormula =
    outRow === null || inRow === null
      ? "0"
      : `IF(OR(${S}!$A$${outRow}="",${S}!$A$${inRow}=""),0,ROUND(ABS(${groupTotal(`${S}!$A$${outRow}`, JC.money_out, JC.money_in)}-${groupTotal(`${S}!$A$${inRow}`, JC.money_in, JC.money_out)}),0))`;
  setColumns(ws, [64, 18, 44, 22]);

  titleCell(ws, "A1", "KIỂM TRA SỔ");
  ws.getCell("A2").value =
    "Trang này tự kiểm tra Nhật ký thu chi và Thiết lập. Số lớn hơn 0 là còn việc phải làm. Không gõ vào trang này, trừ ô vàng ở phần đối chiếu quỹ.";
  ws.getCell("A3").value = "Tình trạng sổ";
  ws.getCell("A3").font = { ...FONT, size: 12, bold: true };
  ws.mergeCells("B3:D3");
  const status = ws.getCell(check.status);
  status.value = formula(
    `IF(B${check.errors}+B${check.setupIssues}>0,"✗ Sổ còn lỗi: số liệu ở trang Tổng hợp chưa đáng tin. Sửa các điểm đỏ bên dưới.",IF(B${check.warnings}+B${check.noStock}+B${check.fundDiff}+B${check.transferGap}+IF(B${check.rowsUsed}>=${JOURNAL_ROWS_WARN},1,0)>0,"⚠ Sổ dùng được nhưng còn chỗ cần xem lại.","✓ Sổ khớp, không phát hiện lỗi."))`,
  );
  status.font = { ...FONT, size: 12, bold: true };

  sectionRow(ws, check.header - 1, "CÁC ĐIỂM KIỂM TRA", 4);
  ["Điểm kiểm tra", "Số", "Cách sửa"].forEach((text, i) => headerCell(ws.getCell(check.header, i + 1), text, COLOR.grey));
  ws.mergeCells(check.header, 3, check.header, 4);
  const items: [number, string, string, string][] = [
    [
      check.errors,
      "Dòng Nhật ký cần sửa (lỗi)",
      `SUMPRODUCT(--(LEN(${rng(JC.fix)})>0))`,
      "Mở trang Nhật ký thu chi, lọc cột \"Cần sửa\" khác trống, sửa từng dòng theo lời nhắc.",
    ],
    [
      check.warnings,
      "Dòng Nhật ký cần xem lại (cảnh báo)",
      `SUMPRODUCT(--(LEN(${rng(JC.review)})>0))`,
      "Lọc cột \"Cần xem lại\" khác trống. Dòng này vẫn được tính, nhưng có thể không được tính vào chi phí hoặc khấu trừ thuế.",
    ],
    [
      check.setupIssues,
      "Trang Thiết lập còn thiếu hoặc sai: nhóm trùng tên, thiếu Kiểu, Kiểu sai khối, nhóm Doanh thu đã có số mà thiếu tỷ lệ GTGT trực tiếp, quỹ trùng tên",
      `SUMPRODUCT((${names}<>"")*(COUNTIF(${names},${names})>1))+SUMPRODUCT((${names}<>"")*(${kinds}=""))+${wrongBlock(incNames, incKinds, INCOME_KINDS)}+${wrongBlock(expNames, expKinds, EXPENSE_KINDS)}+IF(${method}="${VAT_DIRECT}",SUMPRODUCT((${incNames}<>"")*(${incKinds}="${KIND.revenue}")*(${incRates}="")*(${T}!$N$${summary.incomeDetailFirst}:$N$${summary.incomeDetailLast}<>0)),0)+SUMPRODUCT((${fundNames}<>"")*(COUNTIF(${fundNames},${fundNames})>1))`,
      "Mở trang Thiết lập. Mỗi tên nhóm, tên quỹ chỉ dùng một lần. Mỗi nhóm phải chọn Kiểu của đúng khối (nhóm thu chọn Kiểu khối thu, nhóm chi chọn Kiểu khối chi). Cách tính GTGT Trực tiếp: nhóm Doanh thu đã có số phải có tỷ lệ.",
    ],
    [
      check.noStock,
      "Tháng có mua hàng nhưng chưa gõ hàng tồn kho cuối tháng",
      `SUMPRODUCT((${T}!$B$${summary.purchases}:$M$${summary.purchases}>0)*(${T}!$B$${summary.stockInput}:$M$${summary.stockInput}=""))`,
      "Trang Tổng hợp, ô vàng \"Hàng tồn kho cuối tháng\". Chưa kiểm kê thì lãi lỗ tháng đó chỉ là tạm tính (coi như tồn kho không đổi).",
    ],
    [
      check.fundDiff,
      "Quỹ có số theo sổ khác số thực tế",
      `SUMPRODUCT((C${check.fundFirst}:C${check.fundFirst + 3}<>"")*(D${check.fundFirst}:D${check.fundFirst + 3}<>0))`,
      "Tìm khoản chưa ghi hoặc ghi nhầm quỹ, rồi đối chiếu lại.",
    ],
    [
      check.rowsUsed,
      `Số dòng Nhật ký đã dùng (tối đa ${vnNumber(JOURNAL_ROWS)} dòng)`,
      `SUMPRODUCT(--((LEN(${rng(JC.money_in)})+LEN(${rng(JC.money_out)}))>0))`,
      `Từ ${vnNumber(JOURNAL_ROWS_WARN)} dòng nên ghi gộp bán lẻ theo ngày, hoặc chuẩn bị file mới cho năm sau (số cuối năm là số đầu năm file mới).`,
    ],
    [
      check.transferGap,
      "Chênh lệch giữa tiền chuyển đi và tiền nhận về giữa các quỹ (đồng)",
      transferGapFormula,
      "Mỗi lần chuyển giữa các quỹ phải có 2 dòng cùng số tiền: nhóm Chuyển tiền nội bộ đi và nhóm Nhận tiền chuyển nội bộ. Tìm dòng còn thiếu.",
    ],
  ];
  for (const [row, label, text, fix] of items) {
    ws.getCell(row, 1).value = label;
    const cell = ws.getCell(row, 2);
    cell.value = formula(text);
    cell.numFmt = row === check.transferGap ? MONEY_DASH : row === check.rowsUsed ? "#,##0" : "0";
    cell.alignment = { horizontal: "center", vertical: "top" };
    cell.fill = solid(COLOR.auto);
    ws.mergeCells(row, 3, row, 4);
    const fixCell = ws.getCell(row, 3);
    fixCell.value = fix;
    fixCell.alignment = { vertical: "top", wrapText: true };
    ws.getCell(row, 1).alignment = { vertical: "top", wrapText: true };
    ws.getRow(row).height = 44;
  }
  ws.addConditionalFormatting({
    ref: `B${check.errors}:B${check.transferGap}`,
    rules: [
      fillRule(`AND($B${check.errors}>0,OR(ROW()=${check.errors},ROW()=${check.setupIssues}))`, 1, COLOR.alert),
      fillRule(`$B${check.errors}>0`, 2, COLOR.warn),
    ],
  });

  ws.addConditionalFormatting({
    ref: `B${check.rowsUsed}`,
    rules: [fillRule(`$B${check.rowsUsed}>=${JOURNAL_ROWS_WARN}`, 4, COLOR.warn)],
  });

  sectionRow(ws, check.reconcileHeader - 1, "ĐỐI CHIẾU SỐ DƯ QUỸ VỚI THỰC TẾ", 4);
  ["Quỹ", "Số dư theo sổ (đồng)", "Số dư thực tế bạn đếm hoặc xem (đồng)", "Chênh lệch (đồng)"].forEach((text, i) => {
    headerCell(ws.getCell(check.reconcileHeader, i + 1), text, i === 2 ? COLOR.blue : COLOR.grey);
  });
  ws.getRow(check.reconcileHeader).height = 32;
  setup.fundRows.forEach((setupRow, i) => {
    const row = check.fundFirst + i;
    const name = `${S}!$A$${setupRow}`;
    ws.getCell(row, 1).value = formula(`IF(${name}="","",${name})`);
    const book = ws.getCell(row, 2);
    book.value = formula(`IF(${name}="","",${S}!$B$${setupRow}+SUMIFS(${rng(JC.money_in)},${rng(JC.fund)},${name})-SUMIFS(${rng(JC.money_out)},${rng(JC.fund)},${name}))`);
    book.numFmt = MONEY_DASH;
    book.fill = solid(COLOR.auto);
    const actual = ws.getCell(row, 3);
    actual.numFmt = MONEY;
    actual.fill = solid(COLOR.input);
    unlock(actual);
    const diff = ws.getCell(row, 4);
    diff.value = formula(`IF(OR(A${row}="",C${row}=""),"",C${row}-B${row})`);
    diff.numFmt = MONEY_DASH;
    diff.fill = solid(COLOR.auto);
  });
  addValidation(ws, `C${check.fundFirst}:C${check.fundFirst + 3}`, {
    type: "decimal",
    allowBlank: true,
    operator: "greaterThanOrEqual",
    formulae: [0],
    showErrorMessage: true,
    errorTitle: "Số dư thực tế",
    error: "Chỉ gõ số, không gõ chữ.",
  });
  ws.addConditionalFormatting({
    ref: `D${check.fundFirst}:D${check.fundFirst + 3}`,
    rules: [fillRule(`AND(ISNUMBER($D${check.fundFirst}),$D${check.fundFirst}<>0)`, 3, COLOR.alert)],
  });
  note(
    ws,
    check.fundFirst + 5,
    "Số dư theo sổ tính đến dòng cuối cùng đã ghi. Đếm tiền trong két hoặc xem số dư ngân hàng đúng vào lúc đó, rồi gõ vào ô vàng. Chênh lệch khác 0 nghĩa là sổ thiếu hoặc thừa một khoản.",
    4,
    44,
  );

  sectionRow(ws, check.lookupSection, "TRA CÔNG NỢ THEO TÊN (khách hàng hoặc nhà cung cấp)", 4);
  ws.getCell(check.lookupName, 1).value = "Gõ tên đúng như đã gõ ở cột Khách hàng / Nhà cung cấp của Nhật ký thu chi";
  ws.getCell(check.lookupName, 1).alignment = { vertical: "top", wrapText: true };
  ws.mergeCells(check.lookupName, 2, check.lookupName, 4);
  const nameCell = ws.getCell(check.lookupName, 2);
  nameCell.numFmt = "@";
  nameCell.fill = solid(COLOR.input);
  unlock(nameCell);
  const partner = `$B$${check.lookupName}`;
  const byPartner = (value: string, kind: string, extra = "") =>
    `SUMIFS(${rng(value)},${rng(JC.partner)},${partner},${rng(JC.kind)},"${kind}"${extra})`;
  const signed = (kind: string, extra = "") => `(${byPartner(JC.money_in, kind, extra)}-${byPartner(JC.money_out, kind, extra)})`;
  const onDebt = `,${rng(JC.fund)},"${FUND_DEBT}"`;
  const lookup: [number, string, string][] = [
    [check.custSales, "Khách đã mua chịu (đồng, gồm thuế GTGT)", `${signed(KIND.revenue, onDebt)}+${signed(KIND.otherIncome, onDebt)}`],
    [check.custPaid, "Khách đã trả nợ hoặc đã đặt cọc", signed(KIND.collect)],
    [check.custBalance, "Khách còn nợ công ty (+) hoặc đã ứng trước (−)", `B${check.custSales}-B${check.custPaid}`],
    [check.supBought, "Công ty đã mua chịu của nhà cung cấp (gồm thuế GTGT)", `-(${signed(KIND.purchase, onDebt)}+${signed(KIND.expense, onDebt)}+${signed(KIND.asset, onDebt)})`],
    [check.supPaid, "Công ty đã trả nợ hoặc đã ứng trước cho nhà cung cấp", `-${signed(KIND.payDebt)}`],
    [check.supBalance, "Công ty còn nợ nhà cung cấp (+) hoặc đã ứng trước (−)", `B${check.supBought}-B${check.supPaid}`],
  ];
  for (const [row, label, text] of lookup) {
    ws.getCell(row, 1).value = label;
    const cell = ws.getCell(row, 2);
    const balance = row === check.custBalance || row === check.supBalance;
    cell.value = formula(`IF(${partner}="","",${text})`);
    cell.numFmt = MONEY_DASH;
    cell.fill = solid(COLOR.auto);
    if (balance) {
      ws.getCell(row, 1).font = { ...FONT, bold: true };
      cell.font = { ...FONT, bold: true };
    }
  }
  note(
    ws,
    check.lookupNote,
    "Chỉ cộng các dòng Nhật ký có đúng tên này. Chưa gồm số đầu năm ở trang Thiết lập. Tên gõ lệch (thừa dấu cách, khác chữ) cho số sai. Không dùng dấu * ? ~ trong tên.",
    4,
    44,
  );
  lock(ws);
}

function buildSummary(ws: Sheet, spec: LedgerSpec, year: number) {
  void year;
  const { setup, journal, summary: R } = ledgerLayout(spec);
  const S = quoted(SHEETS.setup);
  const J = quoted(SHEETS.journal);
  const rng = (letter: string) => `${J}!$${letter}$${journal.first}:$${letter}$${journal.last}`;
  const lastColumn = MONTH_COLUMNS.length + 2;
  const K = KIND;
  const method = `${S}!$B$7`;
  setColumns(ws, [66, ...MONTH_COLUMNS.map(() => 14), 16]);
  for (let col = 2; col <= lastColumn; col++) ws.getColumn(col).numFmt = MONEY_DASH;
  ws.getColumn(1).alignment = { vertical: "top", wrapText: true };

  titleCell(ws, "A1", "TỔNG HỢP THEO THÁNG");
  ws.getCell("A2").value = formula(
    `'${SHEETS.check}'!${ledgerLayout(spec).check.status}&"   (năm "&${S}!$B$6&", tự tính từ Nhật ký thu chi)"`,
  );
  ws.getCell("A2").font = { ...FONT, bold: true };
  MONTH_COLUMNS.forEach((column, i) => {
    ws.getCell(`${column}${R.bounds}`).value = { formula: `DATE(${S}!$B$6,${i + 1},1)` };
  });
  ws.getCell(`${YEAR_COLUMN}${R.bounds}`).value = { formula: `DATE(${S}!$B$6+1,1,1)` };
  ws.getRow(R.bounds).numFmt = DATE;
  ws.getRow(R.bounds).hidden = true;
  headerCell(ws.getCell(R.header, 1), "Chỉ tiêu (đồng)", COLOR.grey);
  MONTH_COLUMNS.forEach((_, i) => headerCell(ws.getCell(R.header, i + 2), `Tháng ${i + 1}`, COLOR.grey));
  headerCell(ws.getCell(R.header, lastColumn), "Cả năm", COLOR.grey);

  const dateIn = (c: string, n: string) => `${rng(JC.date)},">="&${c}$${R.bounds},${rng(JC.date)},"<"&${n}$${R.bounds}`;
  const dateCum = (n: string) => `${rng(JC.date)},">="&$B$${R.bounds},${rng(JC.date)},"<"&${n}$${R.bounds}`;
  const sumIfs = (value: string, criteria: string) => `SUMIFS(${rng(value)},${criteria})`;
  const ofKind = (kind: string) => `${rng(JC.kind)},"${kind}"`;
  /** Money in minus money out for a kind, with the separately shown VAT taken out. */
  const netOfVat = (kind: string, c: string, n: string) =>
    `${sumIfs(JC.money_in, `${ofKind(kind)},${dateIn(c, n)}`)}-${sumIfs(JC.money_out, `${ofKind(kind)},${dateIn(c, n)}`)}-${sumIfs(JC.split, `${ofKind(kind)},${rng(JC.money_in)},">0",${dateIn(c, n)}`)}+${sumIfs(JC.split, `${ofKind(kind)},${rng(JC.money_out)},">0",${dateIn(c, n)}`)}`;
  /** Money out minus money in for a kind, with the deductible VAT taken out. */
  const costOfKind = (kind: string, c: string, n: string) =>
    `${sumIfs(JC.money_out, `${ofKind(kind)},${dateIn(c, n)}`)}-${sumIfs(JC.money_in, `${ofKind(kind)},${dateIn(c, n)}`)}-${sumIfs(JC.vat_in, `${ofKind(kind)},${dateIn(c, n)}`)}`;
  const cumNet = (kind: string, n: string, extra = "") =>
    `${sumIfs(JC.money_in, `${ofKind(kind)},${extra}${dateCum(n)}`)}-${sumIfs(JC.money_out, `${ofKind(kind)},${extra}${dateCum(n)}`)}`;
  const debtOnly = `${rng(JC.fund)},"${FUND_DEBT}",`;
  /** VAT on cost rows: money out adds, money in (returns) subtracts. */
  const signedVat = (kind: string, c: string, n: string) =>
    `${sumIfs(JC.split, `${ofKind(kind)},${rng(JC.money_out)},">0",${dateIn(c, n)}`)}-${sumIfs(JC.split, `${ofKind(kind)},${rng(JC.money_in)},">0",${dateIn(c, n)}`)}`;

  const monthly = (
    row: number,
    label: string | ExcelJS.CellFormulaValue,
    build: (column: string, next: string, index: number) => string,
    yearTotal: "sum" | "last" | "first" | "none" | string,
  ) => {
    ws.getCell(row, 1).value = label;
    MONTH_COLUMNS.forEach((column, i) => {
      const next = MONTH_COLUMNS[i + 1] ?? YEAR_COLUMN;
      ws.getCell(`${column}${row}`).value = formula(build(column, next, i));
    });
    const yearCell = ws.getCell(`${YEAR_COLUMN}${row}`);
    if (yearTotal === "none") return;
    yearCell.value = formula(
      yearTotal === "sum" ? `SUM(B${row}:M${row})` : yearTotal === "last" ? `M${row}` : yearTotal === "first" ? `B${row}` : yearTotal,
    );
  };
  const bold = (row: number) => {
    ws.getRow(row).font = { ...FONT, bold: true };
  };

  sectionRow(ws, R.totalIn - 1, "A. TIỀN: thu, chi và số dư từng quỹ (không gồm các dòng Ghi nợ)", lastColumn);
  monthly(R.totalIn, "Tiền thu vào", (c, n) => sumIfs(JC.money_in, `${dateIn(c, n)},${rng(JC.fund)},"<>${FUND_DEBT}",${rng(JC.fund)},"<>"`), "sum");
  monthly(R.totalOut, "Tiền chi ra", (c, n) => sumIfs(JC.money_out, `${dateIn(c, n)},${rng(JC.fund)},"<>${FUND_DEBT}",${rng(JC.fund)},"<>"`), "sum");
  monthly(R.net, "Thu trừ chi", (c) => `${c}${R.totalIn}-${c}${R.totalOut}`, "sum");
  setup.fundRows.forEach((setupRow, i) => {
    const name = `${S}!$A$${setupRow}`;
    monthly(
      R.fundFirst + i,
      formula(`IF(${name}="","(quỹ chưa dùng)","Tồn "&${name}&" cuối tháng")`),
      (_c, n) =>
        `IF(${name}="","",${S}!$B$${setupRow}+${sumIfs(JC.money_in, `${rng(JC.fund)},${name},${dateCum(n)}`)}-${sumIfs(JC.money_out, `${rng(JC.fund)},${name},${dateCum(n)}`)})`,
      "last",
    );
  });
  monthly(R.totalMoney, "Tổng tiền hiện có (cộng các quỹ)", (c) => `SUM(${c}${R.fundFirst}:${c}${R.fundFirst + 3})`, "last");
  bold(R.totalMoney);

  sectionRow(ws, R.receivable - 1, "B. CÔNG NỢ VÀ HÀNG TỒN KHO (số dư cuối tháng)", lastColumn);
  monthly(
    R.receivable,
    "Khách còn nợ công ty (phải thu). Số âm: khách đã ứng trước nhiều hơn công nợ",
    (_c, n) =>
      `${S}!$B$19+${cumNet(K.revenue, n, debtOnly)}+${cumNet(K.otherIncome, n, debtOnly)}-(${cumNet(K.collect, n)})`,
    "last",
  );
  const costDebt = (kind: string, n: string) =>
    `${sumIfs(JC.money_out, `${ofKind(kind)},${debtOnly}${dateCum(n)}`)}-${sumIfs(JC.money_in, `${ofKind(kind)},${debtOnly}${dateCum(n)}`)}`;
  monthly(
    R.payable,
    "Công ty còn nợ nhà cung cấp (phải trả). Số âm: công ty đã ứng trước nhiều hơn công nợ",
    (_c, n) =>
      `${S}!$B$20+${costDebt(K.purchase, n)}+${costDebt(K.expense, n)}+${costDebt(K.asset, n)}-(${sumIfs(JC.money_out, `${ofKind(K.payDebt)},${dateCum(n)}`)}-${sumIfs(JC.money_in, `${ofKind(K.payDebt)},${dateCum(n)}`)})`,
    "last",
  );
  ws.getCell(R.stockInput, 1).value = "Hàng tồn kho cuối tháng: bạn gõ sau khi kiểm kê (ô vàng). Để trống = như tháng trước";
  MONTH_COLUMNS.forEach((column) => {
    const cell = ws.getCell(`${column}${R.stockInput}`);
    cell.fill = solid(COLOR.input);
    cell.numFmt = MONEY;
    unlock(cell);
  });
  addValidation(ws, `B${R.stockInput}:M${R.stockInput}`, {
    type: "decimal",
    operator: "greaterThanOrEqual",
    formulae: [0],
    allowBlank: true,
    showErrorMessage: true,
    errorTitle: "Hàng tồn kho",
    error: "Gõ giá trị hàng còn trong kho (đồng, chưa gồm thuế GTGT), chỉ gõ số.",
  });
  monthly(
    R.stockUsed,
    "Hàng tồn kho cuối tháng dùng để tính",
    (c, _n, i) => (i === 0 ? `IF(${c}${R.stockInput}<>"",${c}${R.stockInput},${S}!$B$18)` : `IF(${c}${R.stockInput}<>"",${c}${R.stockInput},${MONTH_COLUMNS[i - 1]}${R.stockUsed})`),
    "last",
  );

  sectionRow(ws, R.revenue - 1, "C. KẾT QUẢ KINH DOANH TẠM TÍNH (tính cả bán chịu, mua chịu). Số theo dõi nội bộ, chưa phải số khai thuế", lastColumn);
  monthly(R.revenue, "Doanh thu bán hàng, dịch vụ (chưa gồm thuế GTGT tách riêng)", (c, n) => netOfVat(K.revenue, c, n), "sum");
  monthly(R.otherIncome, "Thu nhập khác", (c, n) => netOfVat(K.otherIncome, c, n), "sum");
  monthly(R.stockOpen, "Giá vốn: hàng tồn đầu tháng", (_c, _n, i) => (i === 0 ? `${S}!$B$18` : `${MONTH_COLUMNS[i - 1]}${R.stockUsed}`), "first");
  monthly(R.purchases, "Giá vốn: cộng hàng mua trong tháng (chưa gồm thuế GTGT được khấu trừ)", (c, n) => costOfKind(K.purchase, c, n), "sum");
  monthly(R.stockClose, "Giá vốn: trừ hàng tồn cuối tháng", (c) => `${c}${R.stockUsed}`, "last");
  monthly(R.cogs, "Giá vốn hàng bán", (c) => `${c}${R.stockOpen}+${c}${R.purchases}-${c}${R.stockClose}`, "sum");
  monthly(R.opex, "Chi phí hoạt động (chưa gồm thuế GTGT được khấu trừ)", (c, n) => costOfKind(K.expense, c, n), "sum");
  monthly(
    R.vatCost,
    "Trừ: thuế GTGT trực tiếp phải nộp (chỉ khi chọn cách Trực tiếp, vì doanh thu ở trên đã gồm thuế)",
    (c) => `IF(${method}="${VAT_DIRECT}",${c}${R.vatDirect},0)`,
    "sum",
  );
  monthly(R.profit, "LÃI (+) / LỖ (−) TẠM TÍNH", (c) => `${c}${R.revenue}+${c}${R.otherIncome}-${c}${R.cogs}-${c}${R.opex}-${c}${R.vatCost}`, "sum");
  bold(R.profit);
  monthly(R.nonDocs, "Trong đó: chi chưa đủ điều kiện tính vào chi phí thuế (thiếu chứng từ, tiền mặt từ ngưỡng)", (c, n) => sumIfs(JC.weak, dateIn(c, n)), "sum");
  const expKinds = `${S}!$C$${setup.expenseFirst}:$C$${setup.expenseLast}`;
  const expDeduct = `${S}!$D$${setup.expenseFirst}:$D$${setup.expenseLast}`;
  monthly(
    R.nonGroups,
    "Trong đó: chi thuộc nhóm không được trừ (tiền phạt, từ thiện, lương của chủ...)",
    (c) =>
      `SUMPRODUCT((${expDeduct}="${NO}")*((${expKinds}="${K.expense}")+(${expKinds}="${K.purchase}"))*${c}${R.expenseDetailFirst}:${c}${R.expenseDetailLast})`,
    "sum",
  );
  monthly(R.profitTax, "Lãi, lỗ sau khi cộng lại hai khoản trên (ước tính, chưa phải số khai thuế)", (c) => `${c}${R.profit}+${c}${R.nonDocs}+${c}${R.nonGroups}`, "sum");

  sectionRow(ws, R.vatMethod - 1, "D. THUẾ GTGT TẠM TÍNH (theo cách tính chọn ở trang Thiết lập). Chỉ khối của cách đang chọn có số", lastColumn);
  ws.getCell(R.vatMethod, 1).value = formula(`"Cách tính đang chọn: "&${method}`);
  ws.getCell(R.vatMethod, 1).font = { ...FONT, bold: true };
  const direct = `${method}="${VAT_DIRECT}"`;
  monthly(
    R.vatOut,
    "Khấu trừ: thuế đầu ra (thuế GTGT trên hóa đơn bán ra)",
    (c, n) => `IF(${direct},0,${[K.revenue, K.otherIncome].map((kind) => `${sumIfs(JC.split, `${ofKind(kind)},${rng(JC.money_in)},">0",${dateIn(c, n)}`)}-${sumIfs(JC.split, `${ofKind(kind)},${rng(JC.money_out)},">0",${dateIn(c, n)}`)}`).join("+")})`,
    "sum",
  );
  monthly(R.vatIn, "Khấu trừ: thuế đầu vào được khấu trừ (có hóa đơn, đúng điều kiện thanh toán)", (c, n) => `IF(${direct},0,${sumIfs(JC.vat_in, dateIn(c, n))})`, "sum");
  monthly(
    R.vatNotDeductible,
    "Khấu trừ: thuế đầu vào chưa được khấu trừ (cần xem lại, đã tính vào chi phí)",
    (c, n) => `IF(${direct},0,${signedVat(K.purchase, c, n)}+${signedVat(K.expense, c, n)}+${signedVat(K.asset, c, n)}-${sumIfs(JC.vat_in, dateIn(c, n))})`,
    "sum",
  );
  monthly(R.vatDeduction, "Khấu trừ: thuế phải nộp (+) hoặc còn được khấu trừ (−)", (c) => `${c}${R.vatOut}-${c}${R.vatIn}`, "sum");
  const incKinds = `${S}!$C$${setup.incomeFirst}:$C$${setup.incomeLast}`;
  const incRates = `${S}!$E$${setup.incomeFirst}:$E$${setup.incomeLast}`;
  monthly(
    R.vatDirect,
    "Trực tiếp: thuế phải nộp = doanh thu từng nhóm × tỷ lệ (cột Thuế GTGT trực tiếp ở trang Thiết lập)",
    (c) => `IF(${direct},ROUND(SUMPRODUCT((${incKinds}="${K.revenue}")*${incRates}*${c}${R.incomeDetailFirst}:${c}${R.incomeDetailLast}),0),0)`,
    "sum",
  );
  monthly(R.vatPayable, "THUẾ GTGT PHẢI NỘP TẠM TÍNH", (c) => `IF(${direct},${c}${R.vatDirect},${c}${R.vatDeduction})`, "sum");
  bold(R.vatPayable);

  const details = (
    title: string,
    first: number,
    lastRow: number,
    totalRow: number,
    firstSetup: number,
    build: (row: number, c: string, n: string) => string,
  ) => {
    sectionRow(ws, first - 1, title, lastColumn);
    for (let row = first; row <= lastRow; row++) {
      const source = `${S}!$A$${firstSetup + (row - first)}`;
      ws.getCell(row, 1).value = formula(`IF(${source}="","",${source})`);
      MONTH_COLUMNS.forEach((column, i) => {
        const next = MONTH_COLUMNS[i + 1] ?? YEAR_COLUMN;
        ws.getCell(`${column}${row}`).value = formula(`IF($A${row}="",0,${build(row, column, next)})`);
      });
      ws.getCell(`${YEAR_COLUMN}${row}`).value = formula(`SUM(B${row}:M${row})`);
    }
    ws.getCell(totalRow, 1).value = "Cộng";
    [...MONTH_COLUMNS, YEAR_COLUMN].forEach((column) => {
      ws.getCell(`${column}${totalRow}`).value = formula(`SUM(${column}${first}:${column}${lastRow})`);
    });
    bold(totalRow);
  };
  const ofGroup = (row: number) => `${rng(JC.group)},$A${row}`;
  details(
    "E. CHI TIẾT CÁC NHÓM THU (chưa gồm thuế GTGT tách riêng)",
    R.incomeDetailFirst,
    R.incomeDetailLast,
    R.incomeTotal,
    setup.incomeFirst,
    (row, c, n) =>
      `${sumIfs(JC.money_in, `${ofGroup(row)},${dateIn(c, n)}`)}-${sumIfs(JC.money_out, `${ofGroup(row)},${dateIn(c, n)}`)}-${sumIfs(JC.split, `${ofGroup(row)},${rng(JC.money_in)},">0",${dateIn(c, n)}`)}+${sumIfs(JC.split, `${ofGroup(row)},${rng(JC.money_out)},">0",${dateIn(c, n)}`)}`,
  );
  details(
    "F. CHI TIẾT CÁC NHÓM CHI (chưa gồm thuế GTGT được khấu trừ)",
    R.expenseDetailFirst,
    R.expenseDetailLast,
    R.expenseTotal,
    setup.expenseFirst,
    (row, c, n) =>
      `${sumIfs(JC.money_out, `${ofGroup(row)},${dateIn(c, n)}`)}-${sumIfs(JC.money_in, `${ofGroup(row)},${dateIn(c, n)}`)}-${sumIfs(JC.vat_in, `${ofGroup(row)},${dateIn(c, n)}`)}`,
  );

  ws.views = [{ state: "frozen", ySplit: R.header, xSplit: 1 }];
  ws.pageSetup = { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
  lock(ws);
}


function buildHowto(ws: Sheet, spec: LedgerSpec) {
  const widths = [46, 38, 8, 22, 78];
  setColumns(ws, widths);
  for (let i = 1; i <= widths.length; i++) ws.getColumn(i).alignment = { vertical: "top", wrapText: true };
  titleCell(ws, "A1", "GHI THẾ NÀO");
  ws.getCell("A2").value =
    "Gặp việc nào thì ghi một dòng vào trang Nhật ký thu chi: chọn đúng Nhóm và Quỹ như bảng dưới. Cột Thu hoặc Chi: ghi vào cột đúng với chữ trong bảng.";
  ws.getCell("A2").alignment = { wrapText: false };
  if (spec.status !== "published" && spec.sample_notice) {
    const draft = ws.getCell("A3");
    draft.value = `${spec.sample_notice}. Bảng này là cách ghi sổ thông dụng, chưa phải quy định. Chỗ nào nhắc luật đều chưa được kế toán viên duyệt.`;
    draft.font = { ...FONT, bold: true, color: { argb: "FFC62828" } };
    draft.alignment = { wrapText: false };
  }
  ["Việc xảy ra", "Chọn nhóm", "Thu / Chi", "Quỹ", "Lưu ý"].forEach((text, i) => headerCell(ws.getCell(4, i + 1), text, COLOR.blue));
  ws.getRow(4).height = 24;
  const lines = (text: string, width: number) => Math.max(1, Math.ceil(text.length / (width * 0.95)));
  let row = 5;
  for (const family of spec.situations) {
    sectionRow(ws, row, family.title, widths.length);
    ws.getCell(row, 1).alignment = { vertical: "middle", wrapText: false };
    row++;
    ws.mergeCells(row, 1, row, widths.length);
    const intro = ws.getCell(row, 1);
    intro.value = family.intro;
    intro.font = { ...FONT, italic: true };
    intro.alignment = { vertical: "top", wrapText: true };
    ws.getRow(row).height = lines(family.intro, widths.reduce((a, b) => a + b, 0)) * 13 + 4;
    row++;
    for (const item of family.items) {
      const values = [item.when, item.group, item.side, item.fund, item.note];
      values.forEach((value, i) => {
        ws.getCell(row, i + 1).value = value;
      });
      const height = Math.max(...values.map((value, i) => lines(value, widths[i])));
      ws.getRow(row).height = height * 13 + 4;
      row++;
    }
  }
  ws.views = [{ state: "frozen", ySplit: 4, xSplit: 0 }];
  ws.pageSetup = { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "4:4" };
}

function buildGuide(ws: Sheet, spec: LedgerSpec, year: number) {
  const textColumns = [2, 9] as const;
  const textWidth = JOURNAL_WIDTHS.slice(0, textColumns[1] - 1).reduce((sum, width) => sum + width, 0);
  setColumns(ws, [3, ...JOURNAL_WIDTHS.slice(0, JOURNAL_INPUT_COLUMNS)]);
  let row = 1;

  const text = (value: string, font: Partial<ExcelJS.Font> = {}) => {
    ws.mergeCells(row, textColumns[0], row, textColumns[1]);
    const cell = ws.getCell(row, textColumns[0]);
    cell.value = value;
    const size = font.size ?? FONT.size;
    cell.font = { ...FONT, ...font };
    cell.alignment = { vertical: "top", wrapText: true };
    const charsPerLine = textWidth * (FONT.size / size);
    ws.getRow(row).height = Math.ceil(value.length / charsPerLine) * (size + 4) + 2;
    row++;
  };
  const heading = (value: string) => {
    row++;
    ws.mergeCells(row, textColumns[0], row, textColumns[1]);
    const cell = ws.getCell(row, textColumns[0]);
    cell.value = value;
    cell.font = { ...FONT, bold: true };
    cell.fill = solid(COLOR.section);
    row++;
  };

  text(`${spec.title.toUpperCase()} – DOANH NGHIỆP SIÊU NHỎ`, { size: 14, bold: true });
  if (spec.status !== "published" && spec.sample_notice) {
    text(`${spec.sample_notice}. ${spec.notice}`, { bold: true, color: { argb: "FFC62828" } });
  } else {
    text(spec.notice);
  }

  heading("CÁCH DÙNG");
  spec.how_to_use.forEach((line, i) => text(`${i + 1}. ${line}`));

  heading("LƯU Ý KHI GHI SỔ");
  spec.notes.forEach((line) => text(`• ${line}`));

  heading("LƯU Ý VỀ THUẾ, BẢO HIỂM, LƯƠNG (nguồn ghi trong ngoặc, nội dung còn là bản nháp)");
  spec.legal_notes.forEach((line) => text(`• ${line}`));

  heading("CHÚ GIẢI MÀU");
  const legend: [string, string][] = [
    [COLOR.input, "Ô nền vàng: bạn gõ vào."],
    [COLOR.blue, "Cột tiêu đề nền xanh (trang Nhật ký thu chi): bạn gõ vào."],
    [COLOR.grey, "Cột tiêu đề nền xám và ô nền xám: file tự tính, không gõ vào. Các ô này đã khóa (không mật khẩu)."],
    [COLOR.alert, "Dòng đỏ nhạt: dòng còn lỗi, xem lời nhắc ở cột \"Cần sửa\"."],
    [COLOR.warn, "Ô cam: cần xem lại, xem lời nhắc ở cột \"Cần xem lại\". Dòng vẫn được tính."],
  ];
  for (const [argb, label] of legend) {
    ws.getCell(row, 2).fill = solid(argb);
    ws.mergeCells(row, 3, row, textColumns[1]);
    ws.getCell(row, 3).value = label;
    row++;
  }

  heading("VÍ DỤ CÁCH GHI Ở TRANG NHẬT KÝ THU CHI (số giả định)");
  JOURNAL_HEADERS.slice(0, JOURNAL_INPUT_COLUMNS).forEach((label, i) => headerCell(ws.getCell(row, i + 2), label, COLOR.blue));
  ws.getRow(row).height = 44;
  row++;
  for (const example of spec.examples) {
    const values: ExcelJS.CellValue[] = [
      new Date(Date.UTC(year, example.month - 1, example.day)),
      example.doc,
      example.content,
      example.group,
      example.money_in,
      example.money_out,
      example.vat,
      example.fund,
      example.doc_type,
      example.invoice,
      example.partner,
      example.note,
    ];
    values.forEach((value, i) => {
      const cell = ws.getCell(row, i + 2);
      cell.value = value === "" ? null : value;
      if (i === 0) cell.numFmt = DATE;
      if (i >= 4 && i <= 6) cell.numFmt = MONEY;
    });
    row++;
  }

  row++;
  text(`Nguồn: Sổ tay DN Siêu nhỏ. Cập nhật: ${spec.updated_at}. Thông tin mang tính tham khảo, không phải tư vấn kế toán hay thuế.`, { italic: true });
}

export function formLayout(form: FormSpec, rows: number) {
  const grouped = form.columns.some((column) => column.group);
  const header = 8;
  const subHeader = grouped ? header + 1 : header;
  const opening = form.balances ? subHeader + 1 : null;
  const first = (opening ?? subHeader) + 1;
  const last = first + rows - 1;
  const total = last + 1;
  const closing = form.balances ? total + 1 : null;
  return { header, subHeader, opening, first, last, total, closing, footer: (closing ?? total) + 2 };
}

function buildForm(ws: Sheet, spec: LedgerSpec, form: FormSpec) {
  const S = quoted(SHEETS.setup);
  const layout = formLayout(form, spec.form_rows);
  const count = form.columns.length;
  const describe = form.columns.findIndex((column) => column.label === "Diễn giải") + 1;
  setColumns(
    ws,
    form.columns.map((column) => (column.label === "Diễn giải" ? 34 : column.kind === "money" ? 15 : 13)),
  );
  form.columns.forEach((column, i) => {
    const col = ws.getColumn(i + 1);
    if (column.kind === "date") col.numFmt = DATE;
    if (column.kind === "money") col.numFmt = MONEY;
    if (column.kind === "text") col.numFmt = "@";
  });
  ws.getColumn(describe).alignment = { vertical: "top", wrapText: true };

  const half = Math.max(2, Math.floor(count / 2));
  ws.mergeCells(1, 1, 1, half);
  ws.getCell(1, 1).value = formula(`"Đơn vị: "&${S}!$B$4`);
  ws.mergeCells(2, 1, 2, half);
  ws.getCell(2, 1).value = formula(`"Mã số thuế: "&${S}!$B$5`);
  ws.mergeCells(1, half + 1, 1, count);
  const code = ws.getCell(1, half + 1);
  code.value = `Mẫu số ${form.code}`;
  code.font = { ...FONT, bold: true };
  code.alignment = { horizontal: "center" };
  ws.mergeCells(2, half + 1, 2, count);
  const issue = ws.getCell(2, half + 1);
  issue.value = spec.form_issue_line;
  issue.font = { ...FONT, italic: true };
  issue.alignment = { horizontal: "center", wrapText: true };
  ws.getRow(2).height = 28;

  const centered = (row: number, value: ExcelJS.CellValue, font: Partial<ExcelJS.Font> = {}) => {
    ws.mergeCells(row, 1, row, count);
    const cell = ws.getCell(row, 1);
    cell.value = value;
    cell.font = { ...FONT, ...font };
    cell.alignment = { horizontal: "center", wrapText: true };
  };
  centered(4, form.title, { size: 12, bold: true });
  ws.getRow(4).height = 32;
  centered(5, formula(`"Năm "&${S}!$B$6`));
  if (form.subtitle) centered(6, form.subtitle);
  if (spec.status !== "published" && spec.sample_notice) {
    centered(7, `${spec.sample_notice}. Trang này để trống, bạn tự ghi. Chưa tự lấy số từ trang ${SHEETS.journal}.`, {
      bold: true,
      color: { argb: "FFC62828" },
    });
  }

  form.columns.forEach((column, i) => {
    const col = i + 1;
    if (column.group) {
      headerCell(ws.getCell(layout.header, col), column.group, COLOR.blue);
      headerCell(ws.getCell(layout.subHeader, col), column.label, COLOR.blue);
    } else {
      headerCell(ws.getCell(layout.header, col), column.label, COLOR.blue);
      if (layout.subHeader !== layout.header) ws.mergeCells(layout.header, col, layout.subHeader, col);
    }
  });
  for (let i = 0; i < count; ) {
    const group = form.columns[i].group;
    let j = i;
    while (group && j + 1 < count && form.columns[j + 1].group === group) j++;
    if (group && j > i) ws.mergeCells(layout.header, i + 1, layout.header, j + 1);
    i = j + 1;
  }
  ws.getRow(layout.header).height = 30;
  ws.getRow(layout.subHeader).height = 30;

  const labelRow = (row: number | null, text: string, bold = true) => {
    if (row === null) return;
    const cell = ws.getCell(row, describe);
    cell.value = text;
    cell.font = { ...FONT, bold };
  };
  labelRow(layout.opening, "Số dư đầu kỳ");
  for (let row = layout.first; row <= layout.last; row++) {
    for (let col = 1; col <= count; col++) ws.getCell(row, col).fill = solid(COLOR.input);
  }
  labelRow(layout.total, "Cộng số phát sinh trong kỳ");
  form.columns.forEach((column, i) => {
    if (column.kind !== "money" || !column.total) return;
    const letter = ws.getColumn(i + 1).letter;
    const cell = ws.getCell(layout.total, i + 1);
    cell.value = formula(`SUM(${letter}${layout.first}:${letter}${layout.last})`);
    cell.fill = solid(COLOR.auto);
    cell.font = { ...FONT, bold: true };
  });
  labelRow(layout.closing, "Số dư cuối kỳ");

  let row = layout.footer;
  ws.getCell(row++, 1).value = "- Sổ này có … trang, đánh số từ trang 01 đến trang …";
  ws.getCell(row++, 1).value = "- Ngày mở sổ: …";
  row++;
  const signers: [string, string][] = [
    ["Người lập biểu", "(Ký, họ tên)"],
    ["Kế toán trưởng", "(Ký, họ tên)"],
    ["Người đại diện theo pháp luật", "(Ký, họ tên, đóng dấu)"],
  ];
  const span = Math.max(1, Math.floor(count / signers.length));
  signers.forEach(([role, hint], i) => {
    const from = i * span + 1;
    const to = i === signers.length - 1 ? count : from + span - 1;
    ws.mergeCells(row, from, row, to);
    ws.mergeCells(row + 1, from, row + 1, to);
    const roleCell = ws.getCell(row, from);
    roleCell.value = role;
    roleCell.font = { ...FONT, bold: true };
    roleCell.alignment = { horizontal: "center" };
    const hintCell = ws.getCell(row + 1, from);
    hintCell.value = hint;
    hintCell.font = { ...FONT, italic: true };
    hintCell.alignment = { horizontal: "center" };
  });

  ws.views = [{ state: "frozen", ySplit: layout.subHeader, xSplit: 0 }];
  ws.pageSetup = {
    orientation: "landscape",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    printTitlesRow: `${layout.header}:${layout.subHeader}`,
  };
}


/** Leading income groups that are revenue groups: these get their own line on the CIT sheet. */
export function revenueSlotCount(spec: LedgerSpec): number {
  let count = 0;
  while (count < spec.income_groups.length && spec.income_groups[count].kind === KIND.revenue) count++;
  return count;
}

export function citRateLayout(spec: LedgerSpec) {
  const header = 4 + spec.cit_rate_sheet.intro.length + 1;
  const first = header + 1;
  const slots = revenueSlotCount(spec);
  const last = first + slots - 1;
  const other = last + 1;
  const total = other + 1;
  const refHeader = total + 3;
  const refFirst = refHeader + 1;
  const refLast = refFirst + spec.cit_rate_sheet.rates.length - 1;
  return { header, first, last, other, total, slots, refHeader, refFirst, refLast };
}

function buildCitRates(ws: Sheet, spec: LedgerSpec) {
  const { setup, summary } = ledgerLayout(spec);
  const S = quoted(SHEETS.setup);
  const T = quoted(SHEETS.summary);
  const calc = spec.cit_rate_sheet;
  const layout = citRateLayout(spec);
  setColumns(ws, [62, 12, 22, 22]);
  ws.getColumn(1).alignment = { vertical: "top", wrapText: true };
  titleCell(ws, "A1", calc.title);
  ws.getCell("A2").value = formula(`"Năm "&${S}!$B$6`);
  if (spec.status !== "published" && spec.sample_notice) {
    const draft = ws.getCell("A3");
    draft.value = `${spec.sample_notice}. Chỉ để tham khảo, không thay tờ khai thuế.`;
    draft.font = { ...FONT, bold: true, color: { argb: "FFC62828" } };
  }
  calc.intro.forEach((line, i) => {
    const row = 4 + i;
    ws.mergeCells(row, 1, row, 4);
    const cell = ws.getCell(row, 1);
    cell.value = `• ${line}`;
    cell.alignment = { vertical: "top", wrapText: true };
    ws.getRow(row).height = Math.ceil(line.length / 110) * 14 + 2;
  });

  ["Nhóm Doanh thu", "Tỷ lệ", "Doanh thu cả năm (tự lấy từ sổ)", "Thuế TNDN (tự tính)"].forEach((text, i) => {
    headerCell(ws.getCell(layout.header, i + 1), text, COLOR.grey);
  });
  ws.getRow(layout.header).height = 30;
  const kinds = `${S}!$C$${setup.incomeFirst}:$C$${setup.incomeLast}`;
  const rates = `${S}!$F$${setup.incomeFirst}:$F$${setup.incomeLast}`;
  const yearly = `${T}!$N$${summary.incomeDetailFirst}:$N$${summary.incomeDetailLast}`;
  for (let i = 0; i < layout.slots; i++) {
    const row = layout.first + i;
    const setupRow = setup.incomeFirst + i;
    ws.getCell(row, 1).value = formula(`IF(${S}!$A$${setupRow}="","(dòng trống ở trang Thiết lập)",${S}!$A$${setupRow})`);
    const rate = ws.getCell(row, 2);
    rate.value = formula(`IF(${S}!$C$${setupRow}="${KIND.revenue}",N(${S}!$F$${setupRow}),0)`);
    rate.numFmt = "0.0%";
    const revenue = ws.getCell(row, 3);
    revenue.value = formula(`IF(${S}!$C$${setupRow}="${KIND.revenue}",${T}!$N$${summary.incomeDetailFirst + i},0)`);
    revenue.numFmt = MONEY_DASH;
    const tax = ws.getCell(row, 4);
    tax.value = formula(`ROUND(B${row}*C${row},0)`);
    tax.numFmt = MONEY_DASH;
    for (const cell of [rate, revenue, tax]) cell.fill = solid(COLOR.auto);
  }
  ws.getCell(layout.other, 1).value = "Nhóm Doanh thu khác bạn thêm ở các dòng sau trong danh mục Thiết lập";
  const otherRevenue = ws.getCell(layout.other, 3);
  otherRevenue.value = formula(`SUMPRODUCT((${kinds}="${KIND.revenue}")*${yearly})-SUM(C${layout.first}:C${layout.last})`);
  const otherTax = ws.getCell(layout.other, 4);
  otherTax.value = formula(`ROUND(SUMPRODUCT((${kinds}="${KIND.revenue}")*${rates}*${yearly}),0)-SUM(D${layout.first}:D${layout.last})`);
  for (const cell of [otherRevenue, otherTax]) {
    cell.numFmt = MONEY_DASH;
    cell.fill = solid(COLOR.auto);
  }
  ws.getCell(layout.total, 1).value = "Cộng";
  for (const column of ["C", "D"]) {
    const cell = ws.getCell(`${column}${layout.total}`);
    cell.value = formula(`SUM(${column}${layout.first}:${column}${layout.other})`);
    cell.numFmt = MONEY_DASH;
  }
  ws.getRow(layout.total).font = { ...FONT, bold: true };

  sectionRow(ws, layout.refHeader - 1, "BẢNG TỶ LỆ ĐỂ ĐỐI CHIẾU (Nghị định 320/2025/NĐ-CP Điều 12 khoản 4)", 4);
  ["Nhóm ngành", "Tỷ lệ"].forEach((text, i) => headerCell(ws.getCell(layout.refHeader, i + 1), text, COLOR.grey));
  calc.rates.forEach(({ group, rate }, i) => {
    const row = layout.refFirst + i;
    ws.getCell(row, 1).value = group;
    const cell = ws.getCell(row, 2);
    cell.value = rate;
    cell.numFmt = "0.0%";
  });
  const source = ws.getCell(layout.refLast + 2, 1);
  source.value = calc.source;
  source.font = { ...FONT, italic: true };
  lock(ws);
}

export function pitLayout(spec: LedgerSpec) {
  const pit = spec.pit_sheet;
  const selfRow = 4 + pit.intro.length + 1;
  const dependantRow = selfRow + 1;
  const bracketHeader = dependantRow + 2;
  const bracketFirst = bracketHeader + 1;
  const header = bracketFirst + pit.brackets.length + 1;
  const first = header + 1;
  return { selfRow, dependantRow, bracketHeader, bracketFirst, header, first, last: first + pit.rows - 1 };
}

function buildPit(ws: Sheet, spec: LedgerSpec) {
  const S = quoted(SHEETS.setup);
  const pit = spec.pit_sheet;
  const layout = pitLayout(spec);
  setColumns(ws, [28, 18, 18, 14, 20, 18]);
  titleCell(ws, "A1", pit.title);
  ws.getCell("A2").value = formula(`"Năm "&${S}!$B$6`);
  if (spec.status !== "published" && spec.sample_notice) {
    const draft = ws.getCell("A3");
    draft.value = `${spec.sample_notice}. Chỉ để tham khảo, không thay tờ khai thuế.`;
    draft.font = { ...FONT, bold: true, color: { argb: "FFC62828" } };
  }
  pit.intro.forEach((line, i) => {
    const row = 4 + i;
    ws.mergeCells(row, 1, row, 6);
    const cell = ws.getCell(row, 1);
    cell.value = `• ${line}`;
    cell.alignment = { vertical: "top", wrapText: true };
    ws.getRow(row).height = Math.ceil(line.length / 110) * 14 + 2;
  });
  const constant = (row: number, label: string, value: number) => {
    ws.getCell(row, 1).value = label;
    const cell = ws.getCell(row, 2);
    cell.value = value;
    cell.numFmt = MONEY;
    cell.fill = solid(COLOR.auto);
  };
  constant(layout.selfRow, "Giảm trừ bản thân (đồng/tháng)", pit.self_deduction);
  constant(layout.dependantRow, "Giảm trừ mỗi người phụ thuộc (đồng/tháng)", pit.dependant_deduction);

  ["Thu nhập tính thuế/tháng đến (đồng)", "Thuế suất"].forEach((text, i) => headerCell(ws.getCell(layout.bracketHeader, i + 1), text, COLOR.grey));
  pit.brackets.forEach(({ upto, rate }, i) => {
    const row = layout.bracketFirst + i;
    const limit = ws.getCell(row, 1);
    limit.value = upto ?? "Trên mức trước";
    if (upto !== null) limit.numFmt = MONEY;
    const r = ws.getCell(row, 2);
    r.value = rate;
    r.numFmt = "0%";
  });

  const headers = ["Họ tên nhân viên", "Lương chịu thuế (đồng)", "Bảo hiểm nhân viên đóng (đồng)", "Số người phụ thuộc", "Thu nhập tính thuế (tự tính)", "Thuế TNCN (tự tính)"];
  headers.forEach((text, i) => headerCell(ws.getCell(layout.header, i + 1), text, i < 4 ? COLOR.blue : COLOR.grey));
  ws.getRow(layout.header).height = 30;
  for (let row = layout.first; row <= layout.last; row++) {
    for (let col = 1; col <= 4; col++) ws.getCell(row, col).fill = solid(COLOR.input);
    ws.getCell(row, 2).numFmt = MONEY;
    ws.getCell(row, 3).numFmt = MONEY;
    ws.getCell(row, 4).numFmt = "0";
    const taxable = ws.getCell(row, 5);
    taxable.value = formula(
      `IF($B${row}="","",MAX(0,$B${row}-N($C${row})-$B$${layout.selfRow}-$B$${layout.dependantRow}*N($D${row})))`,
    );
    taxable.numFmt = MONEY;
    taxable.fill = solid(COLOR.auto);
    const tax = ws.getCell(row, 6);
    tax.value = formula(`IF($E${row}="","",ROUND(${progressiveTaxFormula(`$E${row}`, pit.brackets)},0))`);
    tax.numFmt = MONEY_DASH;
    tax.fill = solid(COLOR.auto);
  }
  const source = ws.getCell(layout.last + 2, 1);
  source.value = pit.source;
  source.font = { ...FONT, italic: true };
}


function buildDebts(ws: Sheet, spec: LedgerSpec) {
  const { journal, summary, debts, check, setup } = ledgerLayout(spec);
  const S = quoted(SHEETS.setup);
  const J = quoted(SHEETS.journal);
  const T = quoted(SHEETS.summary);
  const rng = (letter: string) => `${J}!$${letter}$${journal.first}:$${letter}$${journal.last}`;
  const K = KIND;
  setColumns(ws, [8, 36, 20, 20, 24, 20, 20, 24], { 3: MONEY_DASH, 4: MONEY_DASH, 5: MONEY_DASH, 6: MONEY_DASH, 7: MONEY_DASH, 8: MONEY_DASH });
  titleCell(ws, "A1", "CÔNG NỢ THEO TỪNG KHÁCH, TỪNG NHÀ CUNG CẤP");
  ws.getCell("A2").value = formula(`'${SHEETS.check}'!${check.status}`);
  ws.getCell("A2").font = { ...FONT, bold: true };
  ws.getCell("A3").value =
    "Chỉ gồm người có dòng bán chịu, mua chịu, trả nợ hoặc đặt cọc ở Nhật ký thu chi, theo thứ tự xuất hiện đầu tiên. Chưa gồm số đầu năm ở trang Thiết lập. Tên gõ lệch (thừa dấu cách, khác chữ) thành hai người. Không gõ vào trang này.";
  ws.getCell("A4").value = formula(
    `IF(MAX(${rng(JC.partner_index)})>${DEBT_ROWS},"⚠ Có "&MAX(${rng(JC.partner_index)})&" người, trang này chỉ có ${DEBT_ROWS} dòng. Người sau đó chỉ nằm trong số cộng chung, dòng Lệch sẽ khác 0. Tra từng người ở trang Kiểm tra.","")`,
  );
  ws.getCell("A4").font = { ...FONT, bold: true, color: { argb: "FFC62828" } };

  const heads = [
    "STT",
    "Tên khách hàng / nhà cung cấp",
    "Khách đã mua chịu (đồng, gồm thuế GTGT)",
    "Khách đã trả nợ, đã đặt cọc",
    "Khách còn nợ công ty (+) / đã ứng trước (−)",
    "Công ty đã mua chịu (gồm thuế GTGT)",
    "Công ty đã trả nợ, đã ứng trước",
    "Công ty còn nợ nhà cung cấp (+) / đã ứng trước (−)",
  ];
  heads.forEach((text, i) => headerCell(ws.getCell(debts.header, i + 1), text, COLOR.grey));
  ws.getRow(debts.header).height = 58;

  /** Money in minus money out, for one person, one kind, optionally only the credit rows. */
  const signed = (partnerCell: string, kind: string, onDebt: boolean) => {
    const base = `${rng(JC.partner)},${partnerCell},${rng(JC.kind)},"${kind}"${onDebt ? `,${rng(JC.fund)},"${FUND_DEBT}"` : ""}`;
    return `(SUMIFS(${rng(JC.money_in)},${base})-SUMIFS(${rng(JC.money_out)},${base}))`;
  };
  const columns = (partnerCell: string): string[] => [
    `${signed(partnerCell, K.revenue, true)}+${signed(partnerCell, K.otherIncome, true)}`,
    signed(partnerCell, K.collect, false),
    "",
    `-(${signed(partnerCell, K.purchase, true)}+${signed(partnerCell, K.expense, true)}+${signed(partnerCell, K.asset, true)})`,
    `-${signed(partnerCell, K.payDebt, false)}`,
    "",
  ];

  for (let i = 0; i < DEBT_ROWS; i++) {
    const row = debts.first + i;
    ws.getCell(row, 1).value = i + 1;
    ws.getCell(row, 1).font = { ...FONT, color: { argb: "FF757575" } };
    ws.getCell(row, 2).value = formula(`IFERROR(INDEX(${rng(JC.partner)},MATCH($A${row},${rng(JC.partner_index)},0)),"")`);
    const [sales, paid, , bought, repaid] = columns(`$B${row}`);
    const text: [number, string][] = [
      [3, sales],
      [4, paid],
      [5, `C${row}-D${row}`],
      [6, bought],
      [7, repaid],
      [8, `F${row}-G${row}`],
    ];
    for (const [column, body] of text) {
      const cell = ws.getCell(row, column);
      cell.value = formula(`IF($B${row}="","",${body})`);
      cell.numFmt = MONEY_DASH;
    }
    for (const column of [5, 8]) ws.getCell(row, column).font = { ...FONT, bold: true };
  }

  // Totals, people without a name, and the check against the Summary sheet
  const first = debts.first;
  const last = debts.last;
  const labels: [number, string][] = [
    [debts.total, "Cộng những người có tên ở danh sách dưới"],
    [debts.blank, "Dòng Nhật ký chưa ghi tên người"],
    [debts.all, "Cộng chung"],
    [debts.diff, "Lệch so với trang Tổng hợp (phải bằng 0)"],
  ];
  for (const [row, label] of labels) {
    ws.mergeCells(row, 1, row, 2);
    ws.getCell(row, 1).value = label;
    ws.getCell(row, 1).font = { ...FONT, bold: row === debts.all };
  }
  const blankPartner = `"="`;
  const blankBase = `${rng(JC.partner)},${blankPartner}`;
  const blankSigned = (kind: string, onDebt: boolean) => {
    const base = `${blankBase},${rng(JC.kind)},"${kind}"${onDebt ? `,${rng(JC.fund)},"${FUND_DEBT}"` : ""}`;
    return `(SUMIFS(${rng(JC.money_in)},${base})-SUMIFS(${rng(JC.money_out)},${base}))`;
  };
  const blankColumns: [number, string][] = [
    [3, `${blankSigned(K.revenue, true)}+${blankSigned(K.otherIncome, true)}`],
    [4, blankSigned(K.collect, false)],
    [5, `C${debts.blank}-D${debts.blank}`],
    [6, `-(${blankSigned(K.purchase, true)}+${blankSigned(K.expense, true)}+${blankSigned(K.asset, true)})`],
    [7, `-${blankSigned(K.payDebt, false)}`],
    [8, `F${debts.blank}-G${debts.blank}`],
  ];
  for (let column = 3; column <= 8; column++) {
    const letter = String.fromCharCode(64 + column);
    ws.getCell(debts.total, column).value = formula(`SUM(${letter}${first}:${letter}${last})`);
    const blank = blankColumns.find(([c]) => c === column)![1];
    ws.getCell(debts.blank, column).value = formula(blank);
    ws.getCell(debts.all, column).value = formula(`${letter}${debts.total}+${letter}${debts.blank}`);
    for (const row of [debts.total, debts.blank, debts.all]) {
      const cell = ws.getCell(row, column);
      cell.numFmt = MONEY_DASH;
      cell.fill = solid(COLOR.auto);
      if (row === debts.all) cell.font = { ...FONT, bold: true };
    }
  }
  // Balances must equal what the Summary shows at the end of the year, less the opening figure typed on the Setup sheet.
  const yearEnd = (row: number) => `${T}!$N$${row}`;
  ws.getCell(debts.diff, 5).value = formula(`E${debts.all}-(${yearEnd(summary.receivable)}-${S}!$B$19)`);
  ws.getCell(debts.diff, 8).value = formula(`H${debts.all}-(${yearEnd(summary.payable)}-${S}!$B$20)`);
  for (const column of [5, 8]) {
    const cell = ws.getCell(debts.diff, column);
    cell.numFmt = MONEY_DASH;
    cell.fill = solid(COLOR.auto);
  }
  ws.addConditionalFormatting({
    ref: `E${debts.diff}:H${debts.diff}`,
    rules: [fillRule(`AND(ISNUMBER(E${debts.diff}),ABS(E${debts.diff})>0.5)`, 1, COLOR.alert)],
  });
  void setup;

  ws.views = [{ state: "frozen", ySplit: debts.header, xSplit: 2 }];
  ws.autoFilter = { from: { row: debts.header, column: 1 }, to: { row: last, column: 8 } };
  ws.pageSetup = { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: `${debts.header}:${debts.header}` };
  lock(ws);
}

export function buildLedgerWorkbook(spec: LedgerSpec, year: number): ExcelJS.Workbook {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Sổ tay DN Siêu nhỏ";
  workbook.calcProperties.fullCalcOnLoad = true;
  buildGuide(workbook.addWorksheet(SHEETS.guide), spec, year);
  buildHowto(workbook.addWorksheet(SHEETS.howto), spec);
  buildSetup(workbook.addWorksheet(SHEETS.setup), spec, year);
  buildJournal(workbook.addWorksheet(SHEETS.journal), spec);
  buildCheck(workbook.addWorksheet(SHEETS.check), spec);
  buildSummary(workbook.addWorksheet(SHEETS.summary), spec, year);
  buildDebts(workbook.addWorksheet(SHEETS.debts), spec);
  for (const form of spec.forms) buildForm(workbook.addWorksheet(form.sheet), spec, form);
  buildCitRates(workbook.addWorksheet(spec.cit_rate_sheet.sheet), spec);
  buildPit(workbook.addWorksheet(spec.pit_sheet.sheet), spec);
  return workbook;
}
