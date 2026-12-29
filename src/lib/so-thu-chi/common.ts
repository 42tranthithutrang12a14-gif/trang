import type { Reviewable } from "@/lib/bat-dau";

// Constants and types shared by the Excel builder (src/lib/so-ke-toan.ts) and the in-app ledger.
// Nothing here may import exceljs: this file is bundled for the browser.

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
/** Which VAT method fits whom (Luật Thuế GTGT 48/2024 Điều 11, 12, checked in NC-021). */
export const VAT_METHOD_HELP =
  "Khấu trừ: doanh thu năm từ 1 tỷ đồng trở lên, có thuế GTGT trên hóa đơn. Trực tiếp: doanh thu dưới 1 tỷ, tính theo tỷ lệ % trên doanh thu, trừ khi công ty chọn khấu trừ (Luật Thuế GTGT 48/2024 Điều 11, 12). Chưa chắc: xem việc \"Xác định cách tính và kỳ khai thuế GTGT\" ở trang Từ 0 - đến 1.";
export const YES = "Có";
export const NO = "Không";
/** Purchases from this amount (VAT included) need a non-cash payment record (Decree 320/2025 Art. 9; Decree 181/2025 Art. 26). */
export const CASH_LIMIT = 5_000_000;
export const DEFAULT_VAT_RATES = [0, 0.05, 0.08, 0.1];
/** Last year of the temporary VAT cuts (8% instead of 10%, and 20% off the direct rates): Nghị quyết 204/2025/QH15, Nghị định 174/2025/NĐ-CP. */
export const VAT_CUT_LAST_YEAR = 2026;
export const VAT_DIRECT_CUT = 0.2;

export type LedgerGroup = {
  name: string;
  kind: string;
  /** Expense groups only. false = never deductible for CIT (fines, charity, owner's pay). Default true. */
  deductible?: boolean;
  /** Revenue groups only: the direct VAT rate is cut by 20% until 31/12/2026 (Nghị định 174/2025). Default true; false for goods outside the cut (steel, excise goods...). */
  vat_reduce_2026?: boolean;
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

/** People listed on the Debts sheet: one row each, in the order they first appear in the journal. */
export const DEBT_ROWS = 300;
export const JOURNAL_ROWS = 3000;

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

/** What the journal tells the user when a row is wrong (must fix) or doubtful (look again). One code per rule. */
export const FIX_TEXT = {
  date: "Thiếu hoặc sai ngày (gõ ngày/tháng/năm)",
  dateOutside: "Ngày ngoài năm ghi sổ",
  group: "Thiếu nhóm",
  groupUnknown: "Nhóm không có trong danh mục hoặc chưa chọn Kiểu",
  fundMissing: "Thiếu quỹ",
  fundUnknown: "Quỹ không có trong danh sách",
  both: "Vừa có Thu vừa có Chi: tách thành hai dòng",
  notNumber: "Số tiền phải là số",
  negative: "Số tiền không được âm",
  vatTooBig: "Thuế GTGT lớn hơn số tiền",
  debtNeedsName: "Ghi nợ cần ghi tên khách hàng hoặc nhà cung cấp",
  debtWrongKind: "Ghi nợ chỉ dùng cho bán chịu (Doanh thu, Thu khác) hoặc mua chịu (Mua hàng, Chi phí, Mua tài sản)",
  negativeBalance: "Tồn quỹ âm: thiếu dòng thu hoặc ghi nhầm quỹ",
  duplicate: "Nghi nhập trùng (cùng số hóa đơn, người, số tiền)",
} as const;
export type FixCode = keyof typeof FIX_TEXT;

export const REVIEW_TEXT = {
  cash: "Chi tiền mặt từ ngưỡng ở trang Thiết lập (hoặc cộng các lần mua cùng người trong ngày): có thể không được tính vào chi phí, không được khấu trừ GTGT",
  docMissing: "Chưa chọn loại chứng từ",
  docNone: "Chi không có chứng từ: có thể không được tính vào chi phí. Mua của người bán nhỏ không có hóa đơn thì lập Bảng kê thu mua",
  invoiceMissing: "Thiếu số hóa đơn",
  revenueNoInvoice: "Doanh thu chưa ghi số hóa đơn",
  vatRate: "Thuế GTGT không khớp mức thuế suất thường gặp: kiểm tra lại số trên hóa đơn",
  vatIgnored: "Tính GTGT trực tiếp: số thuế ghi ở cột này không được dùng",
  dateOrder: "Ngày sớm hơn dòng trên: nên ghi theo thứ tự ngày",
  partnerMissing: "Nên ghi tên khách hàng hoặc nhà cung cấp để theo dõi công nợ",
  vat8Expired: "Mức thuế GTGT 8% chỉ áp dụng đến hết 31/12/2026: kiểm tra hóa đơn và xem đã có văn bản gia hạn chưa",
} as const;
export type ReviewCode = keyof typeof REVIEW_TEXT;

/** The part of the ledger spec the calculation needs. The browser gets only this, not the whole JSON. */
export type LedgerCore = Pick<LedgerSpec, "income_groups" | "expense_groups" | "funds">;
