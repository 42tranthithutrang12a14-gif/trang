import ledgerJson from "@/content/so-ke-toan.json";
import { DOC, FUND_DEBT, VAT_DEDUCTION, VAT_DIRECT, type LedgerSpec } from "@/lib/so-ke-toan";
import { day, model, type Config, type Entry } from "./ledger-recalc";

export const SPEC = ledgerJson as LedgerSpec;
export const CASH = SPEC.funds[0];
export const BANK = SPEC.funds[1];
export const WALLET = SPEC.funds[2];

/** The default groups the scenarios use, so that a rename in the JSON breaks the tests loudly. */
export const G = {
  sell: "Bán hàng hóa",
  service: "Bán dịch vụ",
  make: "Sản xuất, vận tải, dịch vụ gắn hàng hóa",
  rent: "Cho thuê tài sản",
  other: "Hoạt động kinh doanh khác",
  otherIncome: "Thu khác",
  collect: "Khách trả nợ, đặt cọc, ứng trước",
  capital: "Chủ sở hữu góp vốn",
  loan: "Tiền đi vay",
  transferIn: "Nhận tiền chuyển nội bộ",
  buy: "Mua hàng hóa, nguyên vật liệu",
  wage: "Lương, tiền công nhân viên",
  ownerWage: "Lương chủ DNTN, chủ TNHH một thành viên",
  insurance: "Bảo hiểm cho người lao động",
  pitPaid: "Thuế TNCN khấu trừ của nhân viên, nộp thay",
  rentCost: "Thuê mặt bằng, văn phòng",
  marketplaceFee: "Phí sàn, hoa hồng, phí thanh toán",
  interest: "Trả lãi vay",
  fine: "Tiền phạt, tiền chậm nộp",
  payDebt: "Trả nợ, đặt cọc cho nhà cung cấp",
  tax: "Nộp thuế GTGT, TNDN",
  repayLoan: "Trả nợ gốc vay",
  transferOut: "Chuyển tiền nội bộ đi",
  bigAsset: "Mua tài sản giá trị lớn",
} as const;

for (const name of Object.values(G)) {
  if (![...SPEC.income_groups, ...SPEC.expense_groups].some((group) => group.name === name)) {
    throw new Error(`Nhóm "${name}" không còn trong so-ke-toan.json: sửa tests/helpers/ledger-scenarios.ts`);
  }
}

export const indexOfGroup = (name: string) => [...SPEC.income_groups, ...SPEC.expense_groups].findIndex((group) => group.name === name);

/** The spare income slot (empty name in the JSON) that the scenarios turn into a custom group. */
export const SPARE_INCOME_INDEX = SPEC.income_groups.findIndex((group) => group.name === "");
export const CUSTOM = "Bán hàng ký gửi (nhóm tự thêm)";

export type Scenario = {
  id: string;
  title: string;
  config: Config;
  entries: (Entry | null)[];
  /** Rows whose review text must contain the given words. Every other row must have none. */
  reviews: Record<number, string>;
  /** Expected number of rows with an error text. */
  errors: number;
  status: string;
};

// ------------------------------------------------------------------------------------------
// Year 1: VAT by deduction, credit sales and purchases, deposits, returns, stock, all funds.
// ------------------------------------------------------------------------------------------
const deduction: Config = {
  year: 2026,
  method: VAT_DEDUCTION,
  openFunds: { [CASH]: 7_000_000, [BANK]: 20_000_000, [WALLET]: 0 },
  openStock: 10_000_000,
  openReceivable: 5_000_000,
  openPayable: 3_000_000,
  stock: [25_000_000, null, 40_000_000, null, null, null, null, null, null, null, null, 12_000_000],
  groupEdits: [{ index: SPARE_INCOME_INDEX, name: CUSTOM, vatRate: 0.05 }],
  lookup: "Nhà thầu X",
};

const deductionEntries: (Entry | null)[] = [
  // January
  { date: day(2, 1), doc: "PT001", group: G.capital, in: 50_000_000, fund: BANK, partner: "Nguyễn Văn A" },
  { date: day(5, 1), doc: "PC001", group: G.buy, out: 22_000_000, vat: 2_000_000, fund: FUND_DEBT, docType: DOC.invoice, invoice: "A001", partner: "NCC Một" },
  { date: day(6, 1), doc: "PT002", group: G.sell, in: 11_000_000, vat: 1_000_000, fund: CASH, docType: DOC.invoice, invoice: "B001", partner: "Khách lẻ" },
  { date: day(7, 1), doc: "PT003", group: G.sell, in: 55_000_000, vat: 5_000_000, fund: FUND_DEBT, docType: DOC.invoice, invoice: "B002", partner: "Nhà thầu X" },
  { date: day(10, 1), doc: "PC002", group: G.rentCost, out: 4_000_000, fund: CASH, docType: DOC.other, partner: "Chủ nhà" },
  { date: day(12, 1), group: G.transferOut, out: 10_000_000, fund: BANK },
  { date: day(12, 1), group: G.transferIn, in: 10_000_000, fund: CASH },
  { date: day(15, 1), doc: "PC003", group: G.payDebt, out: 22_000_000, fund: BANK, docType: DOC.other, partner: "NCC Một" },
  { date: day(20, 1), doc: "PT004", group: G.collect, in: 30_000_000, fund: BANK, partner: "Nhà thầu X" },
  // February
  { date: day(3, 2), doc: "PT005", group: G.collect, in: 10_000_000, fund: BANK, partner: "Khách Y" },
  { date: day(10, 2), group: G.wage, out: 8_500_000, fund: BANK, docType: DOC.other },
  { date: day(15, 2), group: G.pitPaid, out: 300_000, fund: BANK, docType: DOC.other },
  { date: day(18, 2), group: G.sell, in: 2_200_000, vat: 200_000, fund: WALLET, docType: DOC.invoice, invoice: "S001", partner: "Sàn Shopee" },
  { date: day(20, 2), group: G.marketplaceFee, out: 150_000, fund: WALLET, docType: DOC.other, partner: "Sàn Shopee" },
  { date: day(28, 2), group: G.insurance, out: 2_150_000, fund: BANK, docType: DOC.other },
  // March
  { date: day(5, 3), group: G.buy, out: 33_000_000, vat: 3_000_000, fund: BANK, docType: DOC.invoice, invoice: "A002", partner: "NCC Hai" },
  { date: day(8, 3), group: G.buy, out: 6_600_000, vat: 600_000, fund: CASH, docType: DOC.invoice, invoice: "A003", partner: "NCC Ba" }, // tiền mặt từ 5 triệu
  { date: day(9, 3), group: G.buy, out: 2_000_000, fund: CASH, docType: DOC.list, partner: "Bà Tư" }, // ba lần, cộng lại 6 triệu
  { date: day(9, 3), group: G.buy, out: 2_000_000, fund: CASH, docType: DOC.list, partner: "Bà Tư" },
  { date: day(9, 3), group: G.buy, out: 2_000_000, fund: CASH, docType: DOC.list, partner: "Bà Tư" },
  { date: day(9, 3), group: G.buy, out: 2_000_000, fund: CASH, docType: DOC.list, partner: "Ông Năm" }, // người khác: không cộng
  { date: day(20, 3), group: G.service, in: 5_250_000, vat: 250_000, fund: CASH, docType: DOC.invoice, invoice: "B003", partner: "Khách lẻ" },
  { date: day(25, 3), group: G.sell, out: 5_500_000, vat: 500_000, fund: CASH, docType: DOC.invoice, invoice: "B001-DC", partner: "Khách lẻ" }, // trả lại hàng
  { date: day(26, 3), group: G.buy, in: 11_000_000, vat: 1_000_000, fund: BANK, docType: DOC.invoice, invoice: "A002-DC", partner: "NCC Hai" }, // trả hàng cho NCC
  // April
  { date: day(10, 4), group: G.fine, out: 1_000_000, fund: BANK, docType: DOC.other },
  { date: day(12, 4), group: G.ownerWage, out: 10_000_000, fund: BANK, docType: DOC.other },
  { date: day(15, 4), group: G.tax, out: 3_000_000, fund: BANK },
  { date: day(20, 4), group: G.loan, in: 100_000_000, fund: BANK },
  { date: day(25, 4), group: G.repayLoan, out: 10_000_000, fund: BANK },
  { date: day(26, 4), group: G.interest, out: 1_000_000, fund: BANK, docType: DOC.other },
  { date: day(28, 4), group: G.bigAsset, out: 33_000_000, vat: 3_000_000, fund: BANK, docType: DOC.invoice, invoice: "T001", partner: "Công ty máy" },
  { date: day(30, 4), group: G.otherIncome, in: 500_000, fund: CASH },
  // May, June: the first and last day of a month
  { date: day(31, 5), group: G.sell, in: 1_100_000, vat: 100_000, fund: CASH, docType: DOC.invoice, invoice: "B004", partner: "Khách lẻ" },
  { date: day(1, 6), group: G.sell, in: 2_200_000, vat: 200_000, fund: CASH, docType: DOC.invoice, invoice: "B005", partner: "Khách lẻ" },
  // The group added by the user in a spare slot
  { date: day(10, 7), group: CUSTOM, in: 3_150_000, vat: 150_000, fund: BANK, docType: DOC.invoice, invoice: "K001", partner: "Chủ hàng" },
  // December
  { date: day(15, 12), group: G.sell, out: 1_100_000, vat: 100_000, fund: FUND_DEBT, docType: DOC.invoice, invoice: "B002-DC", partner: "Nhà thầu X" }, // giảm giá sau khi bán chịu
  { date: day(31, 12), group: G.service, in: 1_050_000, vat: 50_000, fund: BANK, docType: DOC.invoice, invoice: "B006", partner: "Khách lẻ" },
];

// The bank balance typed on the Check sheet matches the books; the cash balance is 100,000 higher.
const deductionModel = model(SPEC, deduction, deductionEntries);
deduction.actual = { [CASH]: deductionModel.fundEnd[CASH][11] + 100_000, [BANK]: deductionModel.fundEnd[BANK][11] };

export const YEAR_DEDUCTION: Scenario = {
  id: "W1",
  title: "Một năm tính GTGT theo cách Khấu trừ: bán chịu, mua chịu, đặt cọc, trả hàng, kiểm kê, ví điện tử",
  config: deduction,
  entries: deductionEntries,
  // Index in `deductionEntries`: row 16 is the 6.6 million cash purchase, rows 17-19 the three 2 million purchases from one seller.
  reviews: { 16: "Chi tiền mặt từ ngưỡng", 17: "Chi tiền mặt từ ngưỡng", 18: "Chi tiền mặt từ ngưỡng", 19: "Chi tiền mặt từ ngưỡng" },
  errors: 0,
  status: "⚠",
};

// ------------------------------------------------------------------------------------------
// Year 2: VAT by the direct method.
// ------------------------------------------------------------------------------------------
const direct: Config = {
  year: 2026,
  method: VAT_DIRECT,
  openFunds: { [CASH]: 5_000_000, [BANK]: 0, [WALLET]: 0 },
  openStock: 0,
  openReceivable: 0,
  openPayable: 0,
  stock: [null, null, null, null, 4_000_000],
};

export const YEAR_DIRECT: Scenario = {
  id: "W2",
  title: "Một năm tính GTGT theo cách Trực tiếp: thuế = doanh thu từng nhóm × tỷ lệ, tính vào lãi lỗ",
  config: direct,
  entries: [
    { date: day(5, 1), group: G.capital, in: 20_000_000, fund: BANK },
    { date: day(10, 1), group: G.sell, in: 60_000_000, fund: BANK, docType: DOC.invoice, invoice: "D001", partner: "Khách 1" },
    { date: day(15, 2), group: G.service, in: 40_000_000, fund: BANK, docType: DOC.invoice, invoice: "D002", partner: "Khách 2" },
    { date: day(20, 3), group: G.make, in: 30_000_000, fund: BANK, docType: DOC.invoice, invoice: "D003", partner: "Khách 3" },
    { date: day(10, 4), group: G.other, in: 10_000_000, fund: BANK, docType: DOC.invoice, invoice: "D004", partner: "Khách 4" },
    { date: day(15, 5), group: G.rent, in: 20_000_000, fund: BANK, docType: DOC.invoice, invoice: "D005", partner: "Khách 5" },
    { date: day(20, 5), group: G.buy, out: 11_000_000, vat: 1_000_000, fund: BANK, docType: DOC.invoice, invoice: "M001", partner: "NCC" },
    { date: day(25, 5), group: G.rentCost, out: 3_000_000, fund: BANK, docType: DOC.other, partner: "Chủ nhà" },
    { date: day(28, 5), group: G.sell, in: 33_333_333, fund: FUND_DEBT, docType: DOC.invoice, invoice: "D006", partner: "Khách 6" }, // 1% = 333.333 làm tròn
  ],
  // Row 6 is the purchase that carries a VAT figure: the direct method does not use it.
  reviews: { 6: "không được dùng" },
  errors: 0,
  status: "⚠",
};

// ------------------------------------------------------------------------------------------
// Catalog of mistakes: each row breaks one rule, and the journal must say so on that row.
// ------------------------------------------------------------------------------------------
export type CatalogRow = { entry: Entry; fix: string; review: string; why: string };

const catalogConfig: Config = {
  year: 2026,
  method: VAT_DEDUCTION,
  openFunds: { [CASH]: 100_000_000, [BANK]: 100_000_000, [WALLET]: 0 },
  openStock: 0,
  openReceivable: 0,
  openPayable: 0,
};

export const CATALOG_CONFIG = catalogConfig;

export const CATALOG: CatalogRow[] = [
  { why: "ngày gõ thành chữ", entry: { date: "abc", group: G.sell, in: 1_000_000, fund: CASH, docType: DOC.invoice, invoice: "E01" }, fix: "Thiếu hoặc sai ngày", review: "" },
  { why: "thiếu nhóm", entry: { date: day(2, 1), group: null, out: 1_000_000, fund: CASH, docType: DOC.other }, fix: "Thiếu nhóm", review: "" },
  { why: "nhóm không có trong danh mục", entry: { date: day(3, 1), group: "Nhóm không có", out: 1_000_000, fund: CASH, docType: DOC.other }, fix: "Nhóm không có trong danh mục", review: "" },
  { why: "thiếu quỹ", entry: { date: day(4, 1), group: G.rentCost, out: 1_000_000, fund: null, docType: DOC.other }, fix: "Thiếu quỹ", review: "" },
  { why: "quỹ không có trong danh sách", entry: { date: day(5, 1), group: G.rentCost, out: 1_000_000, fund: "Quỹ lạ", docType: DOC.other }, fix: "Quỹ không có trong danh sách", review: "" },
  { why: "vừa thu vừa chi", entry: { date: day(6, 1), group: G.sell, in: 1_000_000, out: 500_000, fund: CASH, docType: DOC.invoice, invoice: "E02" }, fix: "Vừa có Thu vừa có Chi", review: "" },
  { why: "số tiền âm", entry: { date: day(7, 1), group: G.rentCost, out: -1000, fund: CASH, docType: DOC.other }, fix: "Số tiền không được âm", review: "" },
  { why: "số tiền gõ thành chữ", entry: { date: day(8, 1), group: G.rentCost, out: "một triệu", fund: CASH, docType: DOC.other }, fix: "Số tiền phải là số", review: "" },
  { why: "thuế GTGT 10 triệu trên số tiền 1 triệu", entry: { date: day(9, 1), group: G.sell, in: 1_000_000, vat: 10_000_000, fund: CASH, docType: DOC.invoice, invoice: "E03" }, fix: "Thuế GTGT lớn hơn số tiền", review: "Thuế GTGT không khớp" },
  { why: "bán chịu không ghi tên khách", entry: { date: day(10, 1), group: G.sell, in: 3_300_000, vat: 300_000, fund: FUND_DEBT, docType: DOC.invoice, invoice: "E04" }, fix: "Ghi nợ cần ghi tên", review: "" },
  { why: "Ghi nợ cho nhóm góp vốn", entry: { date: day(11, 1), group: G.capital, in: 1_000_000, fund: FUND_DEBT, partner: "X" }, fix: "Ghi nợ chỉ dùng cho bán chịu", review: "" },
  { why: "Ghi nợ cho nhóm khách trả nợ", entry: { date: day(12, 1), group: G.collect, in: 1_000_000, fund: FUND_DEBT, partner: "X" }, fix: "Ghi nợ chỉ dùng cho bán chịu", review: "" },
  { why: "chi từ ví khi ví chưa có tiền", entry: { date: day(13, 1), group: G.rentCost, out: 500_000, fund: WALLET, docType: DOC.other }, fix: "Tồn quỹ âm", review: "" },
  { why: "nhập trùng một hóa đơn (dòng 1)", entry: { date: day(14, 1), group: G.sell, in: 3_300_000, vat: 300_000, fund: CASH, docType: DOC.invoice, invoice: "E05", partner: "Khách lẻ" }, fix: "Nghi nhập trùng", review: "" },
  { why: "nhập trùng một hóa đơn (dòng 2)", entry: { date: day(14, 1), group: G.sell, in: 3_300_000, vat: 300_000, fund: CASH, docType: DOC.invoice, invoice: "E05", partner: "Khách lẻ" }, fix: "Nghi nhập trùng", review: "" },
  { why: "thuế GTGT 200 nghìn trên 1,1 triệu không khớp thuế suất nào", entry: { date: day(15, 1), group: G.sell, in: 1_100_000, vat: 200_000, fund: CASH, docType: DOC.invoice, invoice: "E06", partner: "K" }, fix: "", review: "Thuế GTGT không khớp" },
  { why: "doanh thu chưa ghi số hóa đơn", entry: { date: day(16, 1), group: G.sell, in: 1_000_000, fund: CASH, partner: "K" }, fix: "", review: "Doanh thu chưa ghi số hóa đơn" },
  { why: "mua hàng chưa chọn loại chứng từ", entry: { date: day(17, 1), group: G.buy, out: 1_000_000, fund: CASH, partner: "K" }, fix: "", review: "Chưa chọn loại chứng từ" },
  { why: "mua hàng không có chứng từ", entry: { date: day(18, 1), group: G.buy, out: 1_000_000, fund: CASH, docType: DOC.none, partner: "K" }, fix: "", review: "Chi không có chứng từ" },
  { why: "chọn Hóa đơn nhưng thiếu số hóa đơn", entry: { date: day(19, 1), group: G.buy, out: 1_000_000, fund: CASH, docType: DOC.invoice, partner: "K" }, fix: "", review: "Thiếu số hóa đơn" },
  { why: "khách trả nợ không ghi tên", entry: { date: day(20, 1), group: G.collect, in: 1_000_000, fund: CASH }, fix: "", review: "Nên ghi tên khách hàng" },
  { why: "mua tiền mặt đúng 5 triệu", entry: { date: day(21, 1), group: G.buy, out: 5_000_000, fund: CASH, docType: DOC.list, partner: "Bà Sáu" }, fix: "", review: "Chi tiền mặt từ ngưỡng" },
  { why: "ngày sớm hơn dòng trên", entry: { date: day(10, 1), group: G.rentCost, out: 100_000, fund: CASH, docType: DOC.other }, fix: "", review: "Ngày sớm hơn dòng trên" },
  { why: "dòng hợp lệ", entry: { date: day(25, 1), group: G.rentCost, out: 100_000, fund: CASH, docType: DOC.other, partner: "Chủ nhà" }, fix: "", review: "" },
  { why: "ngày ngoài năm ghi sổ", entry: { date: day(1, 1, 2027), group: G.rentCost, out: 100_000, fund: CASH, docType: DOC.other }, fix: "Ngày ngoài năm ghi sổ", review: "" },
];

// Setup mistakes: a duplicate group name (2), a group without a kind (1), an expense group with an income kind (1), a duplicate fund name (2).
export const SETUP_ISSUES_CONFIG: Config = {
  ...catalogConfig,
  funds: [CASH, CASH, WALLET, ""],
  groupEdits: [
    { index: indexOfGroup(G.service), name: G.sell },
    { index: indexOfGroup(G.interest), kind: "" },
    { index: indexOfGroup(G.bigAsset), kind: "Doanh thu" },
  ],
};
export const SETUP_ISSUES_EXPECTED = 6;

// Direct method with a revenue group whose rate was cleared: one setup issue.
export const DIRECT_NO_RATE_CONFIG: Config = { ...direct, groupEdits: [{ index: indexOfGroup(G.rent), vatRate: null }] };

// The same year of direct-method sales with the dates moved to 2027, when the 20% cut of the direct rates is over.
export const DIRECT_2027_CONFIG: Config = { ...direct, year: 2027 };
export const DIRECT_2027_ENTRIES: Entry[] = (YEAR_DIRECT.entries as Entry[]).map((entry) => ({
  ...entry,
  date: entry.date instanceof Date ? new Date(Date.UTC(2027, entry.date.getUTCMonth(), entry.date.getUTCDate())) : entry.date,
}));

// Year 2026 where the goods of the first group are outside the cut (steel, excise goods): "Không" in the cut column.
export const DIRECT_NO_CUT_CONFIG: Config = { ...direct, groupEdits: [{ index: indexOfGroup(G.sell), reduce20: false }] };

// A transfer with one leg only, and a purchase with no stock count typed.
export const GAP_CONFIG: Config = { ...catalogConfig };
export const GAP_ENTRIES: Entry[] = [
  { date: day(5, 1), group: G.capital, in: 20_000_000, fund: BANK },
  { date: day(6, 1), group: G.transferOut, out: 10_000_000, fund: BANK },
  { date: day(7, 1), group: G.buy, out: 3_000_000, fund: BANK, docType: DOC.other, partner: "NCC" },
];

// ------------------------------------------------------------------------------------------
// A busy year: many rows, so the sheet is checked at its size limit.
// ------------------------------------------------------------------------------------------
export function busyYear(rows: number): Entry[] {
  const entries: Entry[] = [{ date: day(1, 1), group: G.capital, in: 2_000_000_000, fund: BANK }];
  let invoice = 1;
  for (let i = 1; i < rows; i++) {
    const dayOfYear = 1 + Math.floor((i / rows) * 360);
    const month = 1 + Math.floor((dayOfYear - 1) / 30);
    const date = day(1 + ((dayOfYear - 1) % 28), month);
    const partner = `Đối tác ${i % 120}`;
    switch (i % 6) {
      case 0: entries.push({ date, group: G.sell, in: 1_100_000, vat: 100_000, fund: CASH, docType: DOC.invoice, invoice: `B${invoice++}`, partner }); break;
      case 1: entries.push({ date, group: G.sell, in: 5_500_000, vat: 500_000, fund: FUND_DEBT, docType: DOC.invoice, invoice: `B${invoice++}`, partner }); break;
      case 2: entries.push({ date, group: G.collect, in: 2_000_000, fund: BANK, partner }); break;
      case 3: entries.push({ date, group: G.buy, out: 2_200_000, vat: 200_000, fund: BANK, docType: DOC.invoice, invoice: `M${invoice++}`, partner }); break;
      case 4: entries.push({ date, group: G.rentCost, out: 300_000, fund: CASH, docType: DOC.other, partner }); break;
      default: entries.push({ date, group: G.marketplaceFee, out: 50_000, fund: BANK, docType: DOC.other, partner });
    }
  }
  entries.sort((a, b) => (a.date as Date).getTime() - (b.date as Date).getTime());
  return entries;
}

export const BUSY_CONFIG: Config = {
  year: 2026,
  method: VAT_DEDUCTION,
  openFunds: { [CASH]: 500_000_000, [BANK]: 0, [WALLET]: 0 },
  openStock: 0,
  openReceivable: 0,
  openPayable: 0,
};
