import { describe, it, expect } from "vitest";
import { FIX_TEXT, REVIEW_TEXT, SHEETS, ledgerLayout } from "@/lib/so-ke-toan";
import { computeBook } from "@/lib/so-thu-chi/engine";
import {
  HAS_LIBREOFFICE,
  buildAndRecalculate,
  compareDebts,
  compareSummary,
  model,
  num,
  partnerBalances,
  rowTexts,
  valueAt,
} from "./helpers/ledger-recalc";
import {
  BUSY_CONFIG,
  CATALOG,
  CATALOG_CONFIG,
  DIRECT_2027_CONFIG,
  DIRECT_2027_ENTRIES,
  DIRECT_NO_CUT_CONFIG,
  DIRECT_NO_RATE_CONFIG,
  G,
  GAP_CONFIG,
  GAP_ENTRIES,
  SETUP_ISSUES_CONFIG,
  SETUP_ISSUES_EXPECTED,
  SPEC,
  YEAR_DEDUCTION,
  YEAR_DIRECT,
  busyYear,
} from "./helpers/ledger-scenarios";
import { day, type Entry } from "./helpers/ledger-recalc";

// These tests fill the workbook, let LibreOffice calculate every formula, and compare the result with
// a model written in tests/helpers/ledger-recalc.ts. Skipped where LibreOffice (`soffice`) is not installed.
const LAYOUT = ledgerLayout(SPEC);
const run = HAS_LIBREOFFICE ? describe : describe.skip;
const TIMEOUT = 300_000;

const checkNumber = (calc: Awaited<ReturnType<typeof buildAndRecalculate>>, row: number) => num(calc.getWorksheet(SHEETS.check)!, `B${row}`);
const statusOf = (calc: Awaited<ReturnType<typeof buildAndRecalculate>>) => String(valueAt(calc.getWorksheet(SHEETS.check)!, LAYOUT.check.status));
const yearCell = (calc: Awaited<ReturnType<typeof buildAndRecalculate>>, row: number) => num(calc.getWorksheet(SHEETS.summary)!, `N${row}`);

run("Sổ thu chi tính lại bằng LibreOffice", () => {
  it(
    "TL1: năm tính GTGT khấu trừ khớp mô hình ở cả 12 tháng và cả năm (bán chịu, mua chịu, đặt cọc, trả hàng, kiểm kê, ví)",
    async () => {
      const scenario = YEAR_DEDUCTION;
      const calc = await buildAndRecalculate(SPEC, scenario.config, scenario.entries);
      const expected = model(SPEC, scenario.config, scenario.entries);
      expect(compareSummary(SPEC, scenario.config, calc, expected)).toEqual([]);

      // Numbers worked out by hand from the entries (million đồng in comments), so the model is not the only judge.
      const R = LAYOUT.summary;
      expect(yearCell(calc, R.revenue)).toBe(68_000_000); // 10+50+2+5-5+1+2+3-1+1
      expect(yearCell(calc, R.otherIncome)).toBe(500_000);
      expect(yearCell(calc, R.purchases)).toBe(54_600_000); // 20+30+6,6+6+2-10
      expect(yearCell(calc, R.cogs)).toBe(52_600_000); // tồn đầu 10 + mua 54,6 - tồn cuối 12
      expect(yearCell(calc, R.opex)).toBe(27_100_000);
      expect(yearCell(calc, R.profit)).toBe(-11_200_000); // 68 + 0,5 - 52,6 - 27,1
      expect(yearCell(calc, R.nonDocs)).toBe(12_600_000); // mua tiền mặt 6,6 + 6 từ người bán gõ tên Bà Tư
      expect(yearCell(calc, R.nonGroups)).toBe(11_000_000); // tiền phạt 1 + lương chủ 10
      expect(yearCell(calc, R.vatOut)).toBe(6_350_000);
      expect(yearCell(calc, R.vatIn)).toBe(7_000_000); // 2 + 3 - 1 + 3 (tài sản)
      expect(yearCell(calc, R.vatNotDeductible)).toBe(600_000); // thuế của khoản mua tiền mặt 6,6
      expect(yearCell(calc, R.vatPayable)).toBe(-650_000);
      expect(yearCell(calc, R.receivable)).toBe(18_900_000); // 5 + 53,9 - 30 - 10 (khách Y đặt cọc)
      expect(yearCell(calc, R.payable)).toBe(3_000_000); // 3 + 22 - 22
    },
    TIMEOUT,
  );

  it(
    "TL2: dòng nào cần xem lại thì báo đúng dòng đó, các dòng còn lại để trống; không dòng nào bị đánh dấu lỗi",
    async () => {
      const scenario = YEAR_DEDUCTION;
      const calc = await buildAndRecalculate(SPEC, scenario.config, scenario.entries);
      scenario.entries.forEach((entry, i) => {
        if (!entry) return;
        const texts = rowTexts(calc, SPEC, i);
        expect(texts.fix, `dòng ${i}`).toBe("");
        const want = scenario.reviews[i];
        if (want) expect(texts.review, `dòng ${i}`).toContain(want);
        else expect(texts.review, `dòng ${i}`).toBe("");
      });
      expect(checkNumber(calc, LAYOUT.check.errors)).toBe(0);
      expect(checkNumber(calc, LAYOUT.check.warnings)).toBe(Object.keys(scenario.reviews).length);
      expect(checkNumber(calc, LAYOUT.check.noStock)).toBe(0);
      expect(checkNumber(calc, LAYOUT.check.transferGap)).toBe(0);
      expect(statusOf(calc)).toContain("⚠");
    },
    TIMEOUT,
  );

  it(
    "TL3: đối chiếu quỹ với tiền thật và ô tra công nợ theo tên",
    async () => {
      const scenario = YEAR_DEDUCTION;
      const calc = await buildAndRecalculate(SPEC, scenario.config, scenario.entries);
      expect(checkNumber(calc, LAYOUT.check.fundDiff)).toBe(1); // tiền mặt thực tế hơn sổ 100.000, ngân hàng khớp
      const check = calc.getWorksheet(SHEETS.check)!;
      expect(num(check, `D${LAYOUT.check.fundFirst}`)).toBe(100_000);
      expect(num(check, `D${LAYOUT.check.fundFirst + 1}`)).toBe(0);
      // "Nhà thầu X": bán chịu 55 trừ giảm giá 1,1; đã trả 30
      expect(num(check, `B${LAYOUT.check.custSales}`)).toBe(53_900_000);
      expect(num(check, `B${LAYOUT.check.custPaid}`)).toBe(30_000_000);
      expect(num(check, `B${LAYOUT.check.custBalance}`)).toBe(23_900_000);
    },
    TIMEOUT,
  );

  it(
    "TL4: năm tính GTGT trực tiếp: thuế = doanh thu từng nhóm × tỷ lệ, tính vào lãi lỗ, cột thuế GTGT không được dùng",
    async () => {
      const scenario = YEAR_DIRECT;
      const calc = await buildAndRecalculate(SPEC, scenario.config, scenario.entries);
      const expected = model(SPEC, scenario.config, scenario.entries);
      expect(compareSummary(SPEC, scenario.config, calc, expected)).toEqual([]);
      const R = LAYOUT.summary;
      // Năm 2026: tỷ lệ giảm 20%. (1% × 60 + 5% × 40 + 3% × 30 + 2% × 10 + (5% × 20 + 1% × 33.333.333)) × 80%, làm tròn từng tháng.
      // Tháng 5: (1.000.000 + 333.333,33) × 0,8 = 1.066.666,67 → 1.066.667.
      expect(yearCell(calc, R.vatDirect)).toBe(4_026_667);
      expect(yearCell(calc, R.vatIn)).toBe(0);
      expect(yearCell(calc, R.vatOut)).toBe(0);
      expect(yearCell(calc, R.vatPayable)).toBe(4_026_667);
      // doanh thu gồm thuế 193.333.333 - giá vốn 7 - chi phí 3 - thuế GTGT trực tiếp 4.026.667
      expect(yearCell(calc, R.profit)).toBe(179_306_666);
      scenario.entries.forEach((entry, i) => {
        if (!entry) return;
        const texts = rowTexts(calc, SPEC, i);
        expect(texts.fix, `dòng ${i}`).toBe("");
        const want = scenario.reviews[i];
        if (want) expect(texts.review, `dòng ${i}`).toContain(want);
        else expect(texts.review, `dòng ${i}`).toBe("");
      });
    },
    TIMEOUT,
  );

  it(
    "TL4b: từ năm 2027 tỷ lệ GTGT trực tiếp trở lại đủ; nhóm đặt \"Không giảm 20%\" thì năm 2026 cũng tính đủ",
    async () => {
      const R = LAYOUT.summary;
      // 2027: no cut. 1% × 60 + 5% × 40 + 3% × 30 + 2% × 10 + 5% × 20 + 1% × 33.333.333 = 5.033.333 (làm tròn từng tháng).
      const calc27 = await buildAndRecalculate(SPEC, DIRECT_2027_CONFIG, DIRECT_2027_ENTRIES);
      expect(compareSummary(SPEC, DIRECT_2027_CONFIG, calc27, model(SPEC, DIRECT_2027_CONFIG, DIRECT_2027_ENTRIES))).toEqual([]);
      expect(yearCell(calc27, R.vatDirect)).toBe(5_033_333);

      // 2026 but "Bán hàng hóa" outside the cut: only that group pays the full 1%.
      // Tháng 1: 1% × 60.000.000 = 600.000 (đủ). Tháng 5: 5% × 20.000.000 × 0,8 + 1% × 33.333.333 = 800.000 + 333.333 = 1.133.333.
      const calcNoCut = await buildAndRecalculate(SPEC, DIRECT_NO_CUT_CONFIG, YEAR_DIRECT.entries);
      expect(compareSummary(SPEC, DIRECT_NO_CUT_CONFIG, calcNoCut, model(SPEC, DIRECT_NO_CUT_CONFIG, YEAR_DIRECT.entries))).toEqual([]);
      // 600.000 + 1.600.000 + 720.000 + 160.000 + 1.133.333
      expect(yearCell(calcNoCut, R.vatDirect)).toBe(4_213_333);
    },
    TIMEOUT,
  );

  it(
    "TL4c: hóa đơn từ năm 2027 còn ghi thuế 8% thì dòng đó được nhắc; thuế 10% hoặc 5% thì không",
    async () => {
      const config = { ...YEAR_DEDUCTION.config, year: 2027, groupEdits: [] };
      const entries: Entry[] = [
        { date: day(10, 2, 2027), group: G.sell, in: 1_080_000, vat: 80_000, fund: SPEC.funds[1], docType: "Hóa đơn", invoice: "T8", partner: "Khách 8" },
        { date: day(11, 2, 2027), group: G.sell, in: 1_100_000, vat: 100_000, fund: SPEC.funds[1], docType: "Hóa đơn", invoice: "T10", partner: "Khách 10" },
        { date: day(12, 2, 2027), group: G.sell, in: 1_050_000, vat: 50_000, fund: SPEC.funds[1], docType: "Hóa đơn", invoice: "T5", partner: "Khách 5" },
        // The same 8% in 2026 is fine.
        { date: day(10, 2, 2026), group: G.sell, in: 1_080_000, vat: 80_000, fund: SPEC.funds[1], docType: "Hóa đơn", invoice: "T8b", partner: "Khách 8" },
      ];
      const calc = await buildAndRecalculate(SPEC, config, entries);
      expect(rowTexts(calc, SPEC, 0).review).toContain("8% chỉ áp dụng đến hết 31/12/2026");
      expect(rowTexts(calc, SPEC, 1).review).not.toContain("8%");
      expect(rowTexts(calc, SPEC, 2).review).not.toContain("8%");
      const book = computeBook(SPEC, config, entries);
      expect(book.rows[0].review).toContain("vat8Expired");
      expect(book.rows[1].review).not.toContain("vat8Expired");
      expect(book.rows[2].review).not.toContain("vat8Expired");
    },
    TIMEOUT,
  );

  it(
    "TL5: bảng lỗi cố ý: mỗi dòng sai một quy tắc thì báo đúng lời nhắc ở đúng dòng đó",
    async () => {
      const entries = CATALOG.map((row) => row.entry);
      const calc = await buildAndRecalculate(SPEC, CATALOG_CONFIG, entries);
      let fixRows = 0;
      let reviewRows = 0;
      CATALOG.forEach((row, i) => {
        const texts = rowTexts(calc, SPEC, i);
        if (row.fix) expect(texts.fix, `${i}: ${row.why}`).toContain(row.fix);
        else expect(texts.fix, `${i}: ${row.why}`).toBe("");
        if (row.review) expect(texts.review, `${i}: ${row.why}`).toContain(row.review);
        else expect(texts.review, `${i}: ${row.why}`).toBe("");
        if (row.fix) fixRows++;
        if (row.review) reviewRows++;
      });
      expect(checkNumber(calc, LAYOUT.check.errors)).toBe(fixRows);
      expect(checkNumber(calc, LAYOUT.check.warnings)).toBe(reviewRows);
      expect(statusOf(calc)).toContain("✗");
    },
    TIMEOUT,
  );

  it(
    "TL6: trang Thiết lập sai thì trang Kiểm tra đếm đủ: nhóm trùng tên, thiếu Kiểu, Kiểu sai khối, quỹ trùng tên",
    async () => {
      const calc = await buildAndRecalculate(SPEC, SETUP_ISSUES_CONFIG, []);
      expect(checkNumber(calc, LAYOUT.check.setupIssues)).toBe(SETUP_ISSUES_EXPECTED);
      expect(statusOf(calc)).toContain("✗");
    },
    TIMEOUT,
  );

  it(
    "TL7: cách Trực tiếp mà nhóm Doanh thu chưa có tỷ lệ thì báo lỗi thiết lập",
    async () => {
      const entries = [{ date: day(15, 5), group: G.rent, in: 20_000_000, fund: SPEC.funds[1], docType: "Hóa đơn", invoice: "R1", partner: "Khách" }];
      const calc = await buildAndRecalculate(SPEC, DIRECT_NO_RATE_CONFIG, entries);
      expect(checkNumber(calc, LAYOUT.check.setupIssues)).toBe(1);
      expect(statusOf(calc)).toContain("✗");
      // The same setup is fine while the group has no revenue: only groups in use need a rate.
      const unused = [{ date: day(15, 5), group: G.sell, in: 20_000_000, fund: SPEC.funds[1], docType: "Hóa đơn", invoice: "R2", partner: "Khách" }];
      const fine = await buildAndRecalculate(SPEC, DIRECT_NO_RATE_CONFIG, unused);
      expect(checkNumber(fine, LAYOUT.check.setupIssues)).toBe(0);
    },
    TIMEOUT,
  );

  it(
    "TL8: chuyển tiền một chiều và tháng có mua hàng nhưng chưa kiểm kê đều được nhắc; sổ trắng thì báo khớp",
    async () => {
      const calc = await buildAndRecalculate(SPEC, GAP_CONFIG, GAP_ENTRIES);
      expect(checkNumber(calc, LAYOUT.check.transferGap)).toBe(10_000_000);
      expect(checkNumber(calc, LAYOUT.check.noStock)).toBe(1);
      expect(checkNumber(calc, LAYOUT.check.errors)).toBe(0);
      expect(statusOf(calc)).toContain("⚠");

      expect(checkNumber(calc, LAYOUT.check.rowsUsed)).toBe(GAP_ENTRIES.length);
      const blank = await buildAndRecalculate(SPEC, GAP_CONFIG, []);
      expect(statusOf(blank)).toContain("✓");
      expect(yearCell(blank, LAYOUT.summary.revenue)).toBe(0);
    },
    TIMEOUT,
  );

  it(
    "TL9: gần kín 3.000 dòng vẫn tính đúng, đủ nhanh, và trang Kiểm tra nhắc sắp hết chỗ",
    async () => {
      const entries = busyYear(2900);
      const calc = await buildAndRecalculate(SPEC, BUSY_CONFIG, entries);
      const expected = model(SPEC, BUSY_CONFIG, entries);
      expect(compareSummary(SPEC, BUSY_CONFIG, calc, expected)).toEqual([]);
      expect(checkNumber(calc, LAYOUT.check.rowsUsed)).toBe(2900);
      expect(checkNumber(calc, LAYOUT.check.errors)).toBe(0);
      expect(statusOf(calc)).toContain("⚠");
    },
    TIMEOUT,
  );

  it(
    "TL10: trang Công nợ liệt kê từng người theo thứ tự xuất hiện, số khớp mô hình, cộng khớp trang Tổng hợp",
    async () => {
      const scenario = YEAR_DEDUCTION;
      const calc = await buildAndRecalculate(SPEC, scenario.config, scenario.entries);
      const expected = partnerBalances(SPEC, scenario.config, scenario.entries);
      expect(compareDebts(SPEC, calc, expected)).toEqual([]);
      const D = LAYOUT.debts;
      const ws = calc.getWorksheet(SHEETS.debts)!;
      const names = expected.list.map((p) => p.name);
      // Chỉ người có dòng bán chịu, mua chịu, trả nợ, đặt cọc; người chỉ mua bán tiền mặt (Khách lẻ, Chủ nhà...) không có mặt.
      expect(names).toEqual(["NCC Một", "Nhà thầu X", "Khách Y"]);
      // Tính tay: Nhà thầu X mua chịu 55 trừ giảm giá 1,1 và đã trả 30; NCC Một mua chịu 22 và đã trả 22.
      const row = (name: string) => D.first + names.indexOf(name);
      expect(num(ws, `C${row("Nhà thầu X")}`)).toBe(53_900_000);
      expect(num(ws, `E${row("Nhà thầu X")}`)).toBe(23_900_000);
      expect(num(ws, `F${row("NCC Một")}`)).toBe(22_000_000);
      expect(num(ws, `H${row("NCC Một")}`)).toBe(0);
      expect(num(ws, `E${row("Khách Y")}`)).toBe(-10_000_000); // đặt cọc 10 triệu
      // Cộng chung phải bằng số cuối năm của trang Tổng hợp trừ số đầu năm gõ ở trang Thiết lập.
      expect(num(ws, `E${D.diff}`)).toBe(0);
      expect(num(ws, `H${D.diff}`)).toBe(0);
      expect(String(valueAt(ws, "A4"))).toBe("");
      expect(valueAt(ws, `B${D.first + names.length}`)).toBe("");
    },
    TIMEOUT,
  );

  it(
    "TL11: dòng thiếu tên người vẫn nằm trong cộng chung; quá 300 người thì báo và dòng đối chiếu lệch",
    async () => {
      const noName: Entry[] = [
        { date: day(5, 1), group: G.sell, in: 11_000_000, vat: 1_000_000, fund: "Ghi nợ", docType: "Hóa đơn", invoice: "N1" },
        { date: day(6, 1), group: G.collect, in: 4_000_000, fund: SPEC.funds[1] },
      ];
      const calc = await buildAndRecalculate(SPEC, GAP_CONFIG, noName);
      const D = LAYOUT.debts;
      const ws = calc.getWorksheet(SHEETS.debts)!;
      expect(compareDebts(SPEC, calc, partnerBalances(SPEC, GAP_CONFIG, noName))).toEqual([]);
      expect(num(ws, `C${D.blank}`)).toBe(11_000_000);
      expect(num(ws, `E${D.all}`)).toBe(7_000_000);
      expect(num(ws, `E${D.diff}`)).toBe(0);
      // Bán chịu không ghi tên khách là lỗi ở dòng Nhật ký.
      expect(rowTexts(calc, SPEC, 0).fix).toContain("Ghi nợ cần ghi tên");

      const many: Entry[] = [];
      for (let i = 0; i < 320; i++) many.push({ date: day(1 + (i % 28), 1 + Math.floor(i / 28) % 12), group: G.sell, in: 1_100_000, vat: 100_000, fund: "Ghi nợ", docType: "Hóa đơn", invoice: `M${i}`, partner: `Người ${i}` });
      many.sort((a, b) => (a.date as Date).getTime() - (b.date as Date).getTime());
      const full = await buildAndRecalculate(SPEC, GAP_CONFIG, many);
      const wsFull = full.getWorksheet(SHEETS.debts)!;
      expect(String(valueAt(wsFull, "A4"))).toContain("320 người");
      // 20 người cuối nằm ngoài danh sách: đúng 20 × 1,1 triệu
      expect(Math.abs(num(wsFull, `E${D.diff}`))).toBe(20 * 1_100_000);
      expect(compareDebts(SPEC, full, partnerBalances(SPEC, GAP_CONFIG, many))).toEqual([]);
    },
    TIMEOUT,
  );

  it(
    "TL12: engine của app và file Excel cho cùng lời nhắc ở từng dòng (năm khấu trừ, năm trực tiếp, bảng 25 lỗi cố ý)",
    async () => {
      const cases = [
        { name: "W1", config: YEAR_DEDUCTION.config, entries: YEAR_DEDUCTION.entries },
        { name: "W2", config: YEAR_DIRECT.config, entries: YEAR_DIRECT.entries },
        { name: "catalog", config: CATALOG_CONFIG, entries: CATALOG.map((row) => row.entry) },
      ];
      for (const item of cases) {
        const calc = await buildAndRecalculate(SPEC, item.config, item.entries);
        const computed = computeBook(SPEC, item.config, item.entries);
        item.entries.forEach((entry, i) => {
          if (!entry) return;
          const excel = rowTexts(calc, SPEC, i);
          const row = computed.rows[i];
          expect(row.fix.map((code) => FIX_TEXT[code]).join("; "), `${item.name} dòng ${i}: cần sửa`).toBe(excel.fix);
          expect(row.review.map((code) => REVIEW_TEXT[code]).join("; "), `${item.name} dòng ${i}: cần xem lại`).toBe(excel.review);
          expect(row.kind, `${item.name} dòng ${i}: Kiểu`).toBe(excel.kind);
          if (typeof excel.balance === "number") expect(row.balance, `${item.name} dòng ${i}: tồn quỹ`).toBe(excel.balance);
          else expect(row.balance === null || excel.balance === "", `${item.name} dòng ${i}: tồn quỹ trống`).toBe(true);
        });
        const check = calc.getWorksheet(SHEETS.check)!;
        expect(computed.checks.errorRows, item.name).toBe(num(check, `B${LAYOUT.check.errors}`));
        expect(computed.checks.reviewRows, item.name).toBe(num(check, `B${LAYOUT.check.warnings}`));
        expect(computed.checks.noStockMonths, item.name).toBe(num(check, `B${LAYOUT.check.noStock}`));
        expect(computed.checks.transferGap, item.name).toBe(num(check, `B${LAYOUT.check.transferGap}`));
        expect(computed.checks.rowsUsed, item.name).toBe(num(check, `B${LAYOUT.check.rowsUsed}`));
      }
    },
    TIMEOUT,
  );
});
