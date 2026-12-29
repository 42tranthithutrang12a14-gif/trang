import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/so-thu-chi/xlsx/route";
import ledgerJson from "@/content/so-ke-toan.json";
import { SHEETS, ledgerLayout, type LedgerSpec } from "@/lib/so-ke-toan";
import { emptyBook, parseBook, sortedEntries, toEngine, type Book, type BookEntry } from "@/lib/so-thu-chi/book";
import { FUND_DEBT, JOURNAL_ROWS } from "@/lib/so-thu-chi/common";
import { computeBook } from "@/lib/so-thu-chi/engine";
import { EVENTS, EVENT_BY_ID, G, buildEntries, emptyForm, shortGroup, validate, vatInside, type EventForm } from "@/lib/so-thu-chi/events";
import { FIX_FRIENDLY, REVIEW_FRIENDLY } from "@/lib/so-thu-chi/friendly";
import { FIX_TEXT, REVIEW_TEXT } from "@/lib/so-thu-chi/common";
import { HAS_LIBREOFFICE, compareDebts, compareSummary, num, partnerBalances, recalculate, valueAt, model } from "./helpers/ledger-recalc";

const SPEC = ledgerJson as LedgerSpec;
const CASH = SPEC.funds[0];
const BANK = SPEC.funds[1];
const WALLET = SPEC.funds[2];
const GROUP_NAMES = [...SPEC.income_groups, ...SPEC.expense_groups].map((g) => g.name).filter(Boolean);

const bookWithMoney = (): Book => ({ ...emptyBook(SPEC, 2026), openFunds: { [CASH]: 5_000_000, [BANK]: 50_000_000, [WALLET]: 1_000_000 } });

function form(event: EventForm["event"], patch: Partial<EventForm>): EventForm {
  return { ...emptyForm(event, "2026-03-10"), ...patch };
}

describe("events: các việc người dùng ghi", () => {
  it("UD1: mọi nhóm mà các việc dùng đều có trong so-ke-toan.json (đổi tên nhóm ở JSON sẽ làm test này đỏ)", () => {
    for (const name of Object.values(G)) expect(GROUP_NAMES, name).toContain(name);
    for (const event of EVENTS) for (const name of event.groups(SPEC, bookWithMoney())) expect(GROUP_NAMES, `${event.id}: ${name}`).toContain(name);
    for (const name of GROUP_NAMES) expect(shortGroup(name).length, name).toBeGreaterThan(0);
  });

  it("UD2: thuế GTGT tính ngược từ số tiền đã gồm thuế", () => {
    expect(vatInside(1_100_000, 0.1)).toBe(100_000);
    expect(vatInside(1_050_000, 0.05)).toBe(50_000);
    expect(vatInside(1_080_000, 0.08)).toBe(80_000);
    expect(vatInside(500_000, 0)).toBe(0);
  });

  it("UD3: kiểm tra trước khi lưu: số tiền, ngày trong năm, quỹ, tên người, tiền thuế, chuyển quỹ", () => {
    const book = bookWithMoney();
    const sale = EVENT_BY_ID.get("ban-thu-ngay")!;
    expect(validate(form("ban-thu-ngay", { group: "Bán hàng hóa", fund: CASH }), sale, book)).toMatch(/số tiền/i);
    expect(validate(form("ban-thu-ngay", { amount: 1000, fund: CASH }), sale, book)).toMatch(/loại/i);
    expect(validate(form("ban-thu-ngay", { amount: 1000, group: "Bán hàng hóa" }), sale, book)).toMatch(/tiền nằm ở đâu/i);
    expect(validate(form("ban-thu-ngay", { amount: 1000, group: "Bán hàng hóa", fund: CASH, date: "2025-12-31" }), sale, book)).toMatch(/năm 2026/);
    expect(validate(form("ban-thu-ngay", { amount: 1000, group: "Bán hàng hóa", fund: CASH, vat: 2000 }), sale, book)).toMatch(/thuế/i);
    expect(validate(form("ban-thu-ngay", { amount: 1000, group: "Bán hàng hóa", fund: CASH }), sale, book)).toBeNull();
    // credit sale needs a name
    const credit = EVENT_BY_ID.get("ban-chiu")!;
    expect(validate(form("ban-chiu", { amount: 1000, group: "Bán hàng hóa", credit: true }), credit, book)).toMatch(/tên/i);
    expect(validate(form("ban-chiu", { amount: 1000, group: "Bán hàng hóa", credit: true, partner: "A" }), credit, book)).toBeNull();
    // buying: "not paid yet" needs a name, paid does not
    const buy = EVENT_BY_ID.get("nhap-hang")!;
    expect(validate(form("nhap-hang", { amount: 1000, fund: CASH, credit: true }), buy, book)).toMatch(/tên/i);
    expect(validate(form("nhap-hang", { amount: 1000, fund: CASH }), buy, book)).toBeNull();
    // moves
    const move = EVENT_BY_ID.get("chuyen-quy")!;
    expect(validate(form("chuyen-quy", { amount: 1000, fund: CASH, toFund: CASH }), move, book)).toMatch(/khác nhau/);
    expect(validate(form("chuyen-quy", { amount: 1000, fund: CASH, toFund: BANK }), move, book)).toBeNull();
  });

  it("UD4: ghi đúng mỗi việc thì sổ không báo lỗi nào (không dòng cần sửa)", () => {
    const book = bookWithMoney();
    const cases: EventForm[] = [
      form("ban-thu-ngay", { amount: 1_100_000, group: "Bán hàng hóa", fund: CASH, invoice: "A1", docType: "Hóa đơn", vatRate: 0.1, vat: 100_000 }),
      form("ban-chiu", { amount: 5_500_000, group: "Bán dịch vụ", credit: true, partner: "Khách A", invoice: "A2" }),
      form("khach-tra", { amount: 1_000_000, group: G.collect, fund: BANK, partner: "Khách A" }),
      form("thu-khac", { amount: 200_000, group: G.otherIncome, fund: CASH }),
      form("gop-von", { amount: 10_000_000, group: G.capital, fund: BANK }),
      form("gop-von", { amount: 10_000_000, group: G.loan, fund: BANK }),
      form("nhap-hang", { amount: 2_200_000, group: G.purchase, fund: BANK, docType: "Hóa đơn", invoice: "M1", vatRate: 0.1, vat: 200_000 }),
      form("nhap-hang", { amount: 1_000_000, group: G.purchase, credit: true, partner: "NCC", docType: "Chứng từ khác" }),
      form("chi-phi", { amount: 4_000_000, group: "Thuê mặt bằng, văn phòng", fund: BANK, docType: "Chứng từ khác" }),
      form("luong", { amount: 8_000_000, group: G.wage, fund: BANK }),
      form("tra-nguoi-ban", { amount: 500_000, group: G.payDebt, fund: CASH, partner: "NCC" }),
      form("nop-thue", { amount: 300_000, group: G.tax, fund: BANK }),
      form("mua-tai-san", { amount: 22_000_000, group: G.asset, fund: BANK, docType: "Hóa đơn", invoice: "T1", vatRate: 0.1, vat: 2_000_000 }),
      form("rut-von", { amount: 1_000_000, group: G.draw, fund: BANK }),
      form("chuyen-quy", { amount: 1_000_000, fund: BANK, toFund: CASH }),
    ];
    const entries: BookEntry[] = [];
    for (const item of cases) {
      const def = EVENT_BY_ID.get(item.event)!;
      expect(validate(item, def, book), `${def.title} ${item.group}`).toBeNull();
      entries.push(...buildEntries(item, def, book, SPEC));
    }
    const full = { ...book, entries };
    const engine = toEngine(full);
    const computed = computeBook(SPEC, engine.config, engine.entries);
    const bad = computed.rows.map((row, i) => ({ i, row })).filter(({ row }) => row.fix.length > 0);
    expect(bad.map(({ i, row }) => `${engine.ordered[i].group}: ${row.fix.join(",")}`)).toEqual([]);
    // a move gives two rows with the same amount, one out of one fund and one into the other
    const move = entries.filter((e) => e.pair);
    expect(move).toHaveLength(2);
    expect(move[0].out).toBe(move[1].in);
    expect(computed.checks.transferGap).toBe(0);
  });

  it("UD5: cách tính trực tiếp thì không ghi tiền thuế vào dòng", () => {
    const book: Book = { ...bookWithMoney(), method: "Trực tiếp" };
    const item = form("ban-thu-ngay", { amount: 1_100_000, group: "Bán hàng hóa", fund: CASH, vatRate: 0.1, vat: 100_000, invoice: "A1" });
    const [entry] = buildEntries(item, EVENT_BY_ID.get("ban-thu-ngay")!, book, SPEC);
    expect(entry.vat).toBeUndefined();
  });

  it("UD6: mọi mã lỗi, mã nhắc đều có câu cho người dùng và câu cho file Excel", () => {
    for (const code of Object.keys(FIX_TEXT)) expect(FIX_FRIENDLY[code as keyof typeof FIX_FRIENDLY], code).toBeTruthy();
    for (const code of Object.keys(REVIEW_TEXT)) expect(REVIEW_FRIENDLY[code as keyof typeof REVIEW_FRIENDLY], code).toBeTruthy();
  });
});

describe("book: lưu và đọc", () => {
  it("UD7: sổ lưu rồi đọc lại giống nhau; chữ lạ, JSON hỏng, sổ sai dạng đều cho null", () => {
    const book = { ...bookWithMoney(), entries: [{ id: "a", date: "2026-01-02", group: G.capital, fund: BANK, in: 5, partner: "X" }] };
    expect(parseBook(JSON.stringify(book), SPEC)).toEqual(expect.objectContaining({ year: 2026, entries: book.entries }));
    for (const raw of ["", "abc", "[]", "null", '{"v":2,"entries":[]}', '{"v":1}', '{"v":1,"entries":"x"}']) expect(parseBook(raw, SPEC), raw).toBeNull();
  });

  it("UD8: dòng thiếu trường bắt buộc bị bỏ, số sai kiểu bị bỏ, không quá số dòng của file Excel", () => {
    const rows = [
      { id: "1", date: "2026-01-01", group: G.capital, fund: BANK, in: 100 },
      { id: "2", date: "2026-01-01", group: G.capital, in: 100 }, // no fund
      { date: "2026-01-01", group: G.capital, fund: BANK }, // no id
      { id: "4", date: "2026-01-01", group: G.capital, fund: BANK, in: "100", vat: Infinity },
    ];
    const parsed = parseBook(JSON.stringify({ ...emptyBook(SPEC, 2026), entries: rows }), SPEC)!;
    expect(parsed.entries.map((e) => e.id)).toEqual(["1", "4"]);
    expect(parsed.entries[1].in).toBeUndefined();
    const many = Array.from({ length: JOURNAL_ROWS + 50 }, (_, i) => ({ id: String(i), date: "2026-01-01", group: G.capital, fund: BANK, in: 1 }));
    expect(parseBook(JSON.stringify({ ...emptyBook(SPEC, 2026), entries: many }), SPEC)!.entries).toHaveLength(JOURNAL_ROWS);
  });

  it("UD9: sổ xếp theo ngày, cùng ngày thì theo thứ tự đã gõ", () => {
    const book = {
      ...emptyBook(SPEC, 2026),
      entries: [
        { id: "a", date: "2026-02-01", group: G.capital, fund: BANK, in: 1 },
        { id: "b", date: "2026-01-15", group: G.capital, fund: BANK, in: 1 },
        { id: "c", date: "2026-02-01", group: G.capital, fund: BANK, in: 1 },
      ],
    };
    expect(sortedEntries(book).map((e) => e.id)).toEqual(["b", "a", "c"]);
  });
});

describe("engine: một ngày làm ăn tính tay", () => {
  // The same seven rows the phone test types in. Worked out by hand:
  //  tiền mặt 2.000.000 + bán 1.100.000 + nhận chuyển 1.000.000 = 4.100.000
  //  ngân hàng 30.000.000 - thuê nhà 4.000.000 + khách trả 3.000.000 - chuyển 1.000.000 = 28.000.000
  it("UD10: tiền, doanh thu, chi, công nợ, số dòng cần xem lại đúng như tính tay", () => {
    const book: Book = {
      ...emptyBook(SPEC, 2026),
      openFunds: { [CASH]: 2_000_000, [BANK]: 30_000_000 },
      entries: [
        { id: "1", date: "2026-12-29", group: "Bán hàng hóa", fund: CASH, in: 1_100_000, vat: 100_000, docType: "Hóa đơn", invoice: "0000001" },
        { id: "2", date: "2026-12-29", group: "Bán hàng hóa", fund: FUND_DEBT, in: 5_500_000, partner: "Nhà thầu X" },
        { id: "3", date: "2026-12-29", group: G.purchase, fund: FUND_DEBT, out: 2_200_000, partner: "NCC Một" },
        { id: "4", date: "2026-12-29", group: "Thuê mặt bằng, văn phòng", fund: BANK, out: 4_000_000 },
        { id: "5", date: "2026-12-29", group: G.collect, fund: BANK, in: 3_000_000, partner: "Nhà thầu X" },
        { id: "6", date: "2026-12-29", group: G.transferOut, fund: BANK, out: 1_000_000, pair: "p" },
        { id: "7", date: "2026-12-29", group: G.transferIn, fund: CASH, in: 1_000_000, pair: "p" },
      ],
    };
    const engine = toEngine(book);
    const c = computeBook(SPEC, engine.config, engine.entries);
    expect(c.summary.fundEnd[CASH][11]).toBe(4_100_000);
    expect(c.summary.fundEnd[BANK][11]).toBe(28_000_000);
    expect(c.summary.totalMoney[11]).toBe(32_100_000);
    expect(c.summary.revenue[11]).toBe(6_500_000); // 1.000.000 + 5.500.000
    expect(c.summary.purchases[11] + c.summary.opex[11]).toBe(6_200_000);
    expect(c.summary.receivable[11]).toBe(2_500_000);
    expect(c.summary.payable[11]).toBe(2_200_000);
    expect(c.checks.errorRows).toBe(0);
    expect(c.checks.reviewRows).toBe(3); // mua chịu và tiền thuê nhà chưa chọn giấy tờ; bán chịu chưa có số hóa đơn
    expect(c.checks.transferGap).toBe(0);
    expect(c.partners.list.map((p) => [p.name, p.sold - p.paid, p.bought - p.repaid])).toEqual([
      ["Nhà thầu X", 2_500_000, 0],
      ["NCC Một", 0, 2_200_000],
    ]);
  });
});

describe("xuất Excel", () => {
  const sample: Book = {
    ...emptyBook(SPEC, 2026),
    company: "Cửa hàng thử",
    openFunds: { [CASH]: 2_000_000, [BANK]: 30_000_000 },
    stock: [20_000_000, null, null, null, null, null, null, null, null, null, null, null],
    entries: [
      { id: "1", date: "2026-01-29", group: "Bán hàng hóa", fund: CASH, in: 1_100_000, vat: 100_000, docType: "Hóa đơn", invoice: "0000001", partner: "Khách lẻ", content: "Bán trong ngày" },
      { id: "2", date: "2026-01-29", group: "Bán hàng hóa", fund: FUND_DEBT, in: 5_500_000, vat: 500_000, docType: "Hóa đơn", invoice: "0000002", partner: "Nhà thầu X" },
      { id: "3", date: "2026-01-30", group: G.purchase, fund: FUND_DEBT, out: 2_200_000, vat: 200_000, docType: "Hóa đơn", invoice: "M1", partner: "NCC Một" },
      { id: "4", date: "2026-01-30", group: G.collect, fund: BANK, in: 3_000_000, partner: "Nhà thầu X" },
      { id: "5", date: "2026-01-31", group: "Thuê mặt bằng, văn phòng", fund: BANK, out: 4_000_000, docType: "Chứng từ khác", note: "Tiền thuê tháng 1" },
    ],
  };

  const post = (body: string) => POST(new Request("http://localhost/api/so-thu-chi/xlsx", { method: "POST", body }));

  it("UD11: từ chối dữ liệu hỏng và dữ liệu quá lớn, không báo lỗi máy chủ", async () => {
    expect((await post("khong phai json")).status).toBe(400);
    expect((await post(JSON.stringify({ v: 1 }))).status).toBe(400);
    expect((await post("x".repeat(3_100_000))).status).toBe(413);
  });

  it("UD12: file Excel có đủ các trang, mỗi dòng đã ghi nằm đúng dòng của Nhật ký, kèm tên công ty và số tồn kho", async () => {
    const response = await post(JSON.stringify(sample));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("spreadsheetml");
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await response.arrayBuffer());
    expect(workbook.worksheets.map((ws) => ws.name)).toEqual(SPEC.sheets.map((s) => s.name));
    const L = ledgerLayout(SPEC);
    const journal = workbook.getWorksheet(SHEETS.journal)!;
    const ordered = sortedEntries(sample);
    ordered.forEach((entry, i) => {
      const row = L.journal.first + i;
      expect(journal.getCell(row, 4).value, `D${row}`).toBe(entry.group);
      expect(journal.getCell(row, 8).value, `H${row}`).toBe(entry.fund);
      expect(journal.getCell(row, entry.in ? 5 : 6).value, `E/F${row}`).toBe(entry.in ?? entry.out);
      expect(journal.getCell(row, 1).value).toEqual(new Date(`${entry.date}T00:00:00.000Z`));
    });
    expect(journal.getCell(L.journal.first, 12).value).toBeNull();
    expect(journal.getCell(L.journal.first + 4, 12).value).toBe("Tiền thuê tháng 1");
    expect(workbook.getWorksheet(SHEETS.setup)!.getCell(L.setup.company).value).toBe("Cửa hàng thử");
    expect(workbook.getWorksheet(SHEETS.summary)!.getCell(L.summary.stockInput, 2).value).toBe(20_000_000);
  });

  (HAS_LIBREOFFICE ? it : it.skip)(
    "UD13: LibreOffice tính lại file xuất ra, số trên các trang Tổng hợp, Công nợ khớp engine của app",
    async () => {
      const response = await post(JSON.stringify(sample));
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await response.arrayBuffer());
      const calc = await recalculate(workbook);
      const engine = toEngine(sample);
      const cfg = engine.config;
      expect(compareSummary(SPEC, cfg, calc, model(SPEC, cfg, engine.entries))).toEqual([]);
      expect(compareDebts(SPEC, calc, partnerBalances(SPEC, cfg, engine.entries))).toEqual([]);
      const L = ledgerLayout(SPEC);
      const check = calc.getWorksheet(SHEETS.check)!;
      const computed = computeBook(SPEC, cfg, engine.entries);
      expect(num(check, `B${L.check.errors}`)).toBe(computed.checks.errorRows);
      expect(num(check, `B${L.check.warnings}`)).toBe(computed.checks.reviewRows);
      const { errorRows, reviewRows, noStockMonths, transferGap } = computed.checks;
      expect(String(valueAt(check, L.check.status))).toContain(errorRows > 0 ? "✗" : reviewRows + noStockMonths + transferGap > 0 ? "⚠" : "✓");
      expect(errorRows + reviewRows).toBe(0); // the sample is complete: every row has its paper, so the sheet says everything is in order
    },
    300_000,
  );
});
