import { describe, it, expect } from "vitest";
import type ExcelJS from "exceljs";
import ledgerJson from "@/content/so-ke-toan.json";
import { isOfficialSourceUrl } from "@/lib/content/validate-source";
import {
  CASH_LIMIT,
  DEBT_ROWS,
  DOC,
  EXPENSE_KINDS,
  FUND_DEBT,
  INCOME_KINDS,
  JOURNAL_HEADERS,
  KIND,
  KIND_EFFECT,
  NO,
  SHEETS,
  TRANSFER_IN_GROUP,
  TRANSFER_OUT_GROUP,
  VAT_DEDUCTION,
  VAT_DIRECT,
  YES,
  buildLedgerWorkbook,
  citRateLayout,
  formLayout,
  ledgerLayout,
  pitLayout,
  progressiveTaxFormula,
  type LedgerSpec,
} from "@/lib/so-ke-toan";

const SPEC = ledgerJson as LedgerSpec;
const GROUPS = [...SPEC.income_groups, ...SPEC.expense_groups];
const NAMED = GROUPS.filter((group) => group.name);
const LAYOUT = ledgerLayout(SPEC);
const WORKBOOK = buildLedgerWorkbook(SPEC, 2026);
const ALL_SHEETS = [...Object.values(SHEETS), ...SPEC.forms.map((form) => form.sheet), SPEC.cit_rate_sheet.sheet, SPEC.pit_sheet.sheet];

function sheet(name: string): ExcelJS.Worksheet {
  const ws = WORKBOOK.getWorksheet(name);
  if (!ws) throw new Error(`Thiếu trang ${name}`);
  return ws;
}

function formulaOf(ws: ExcelJS.Worksheet, address: string): string {
  const value = ws.getCell(address).value;
  return value && typeof value === "object" && "formula" in value ? (value.formula ?? "") : "";
}

function validations(ws: ExcelJS.Worksheet): Record<string, ExcelJS.DataValidation> {
  return (ws as unknown as { dataValidations: { model: Record<string, ExcelJS.DataValidation> } }).dataValidations.model;
}

const isProtected = (ws: ExcelJS.Worksheet) => Boolean((ws as unknown as { sheetProtection?: { sheet?: boolean } }).sheetProtection?.sheet);
const isLocked = (cell: ExcelJS.Cell) => cell.protection?.locked !== false;

describe("so-ke-toan.json", () => {
  it("SK1: bản nháp có sample_notice MẪU – CHƯA XÁC MINH và không tự chuyển sang published", () => {
    expect(SPEC.status).toBe("draft");
    expect(SPEC.sample_notice).toContain("MẪU – CHƯA XÁC MINH");
  });

  it("SK2: tên nhóm không trống (trừ dòng trống dành cho người dùng), không trùng nhau", () => {
    const names = NAMED.map((group) => group.name.trim());
    expect(names.every((name) => name.length > 0)).toBe(true);
    expect(new Set(names.map((name) => name.toLowerCase())).size).toBe(names.length);
    for (const group of GROUPS.filter((g) => !g.name)) expect(group.kind, "dòng trống phải có sẵn Kiểu").not.toBe("");
  });

  it("SK3: mỗi nhóm có Kiểu đúng khối; nhóm Doanh thu đứng đầu; tỷ lệ chỉ ở nhóm Doanh thu; cờ không được trừ chỉ ở nhóm chi phí", () => {
    for (const group of SPEC.income_groups) expect(INCOME_KINDS, group.name).toContain(group.kind);
    for (const group of SPEC.expense_groups) expect(EXPENSE_KINDS, group.name).toContain(group.kind);
    const kinds = SPEC.income_groups.map((group) => group.kind);
    const lastRevenue = kinds.lastIndexOf(KIND.revenue);
    expect(kinds.slice(0, lastRevenue + 1).every((kind) => kind === KIND.revenue)).toBe(true);
    for (const group of GROUPS) {
      if (group.kind !== KIND.revenue) {
        expect(group.vat_direct_rate, group.name).toBeUndefined();
        expect(group.cit_rate, group.name).toBeUndefined();
      }
      if (group.deductible === false) expect([KIND.expense, KIND.purchase], group.name).toContain(group.kind);
    }
    for (const kind of [...INCOME_KINDS, ...EXPENSE_KINDS]) expect(KIND_EFFECT[kind], kind).toBeTruthy();
    // Ten kinds in two inline lists: Excel allows 255 characters, and a kind must not contain a comma.
    for (const list of [INCOME_KINDS, EXPENSE_KINDS]) {
      expect(list.join(",").length).toBeLessThan(255);
      expect(list.every((kind) => !kind.includes(","))).toBe(true);
    }
  });

  it("SK4: tỷ lệ thuế GTGT trực tiếp và thuế TNDN theo % của nhóm Doanh thu khớp bảng đã đối chiếu (Luật 48/2024 Điều 12; Nghị định 320/2025 Điều 12)", () => {
    const vat = new Map(SPEC.income_groups.filter((g) => g.name).map((g) => [g.name, g.vat_direct_rate ?? null]));
    expect(vat.get("Bán hàng hóa")).toBe(0.01);
    expect(vat.get("Bán dịch vụ")).toBe(0.05);
    expect(vat.get("Sản xuất, vận tải, dịch vụ gắn hàng hóa")).toBe(0.03);
    expect(vat.get("Hoạt động kinh doanh khác")).toBe(0.02);
    // NC-051 (đã đọc Thông tư 69/2025 Phụ lục I): cho thuê tài sản 5%, TNDN 4%.
    expect(vat.get("Cho thuê tài sản")).toBe(0.05);
    expect(SPEC.income_groups.find((g) => g.name === "Cho thuê tài sản")?.cit_rate).toBe(0.04);
    const tableRates = SPEC.cit_rate_sheet.rates.map((rate) => rate.rate);
    for (const group of SPEC.income_groups.filter((g) => g.kind === KIND.revenue && g.name)) {
      expect(tableRates, group.name).toContain(group.cit_rate);
    }
  });

  it("SK5: ví dụ chỉ dùng nhóm, quỹ, loại chứng từ có trong sổ; mỗi dòng một chiều tiền; chi phí có chứng từ", () => {
    const funds = [...SPEC.funds, FUND_DEBT];
    const docTypes = ["", ...Object.values(DOC)];
    for (const example of SPEC.examples) {
      const group = NAMED.find((g) => g.name === example.group);
      expect(group, example.group).toBeDefined();
      expect(funds).toContain(example.fund);
      expect(docTypes).toContain(example.doc_type);
      expect([example.money_in, example.money_out].filter((amount) => amount !== null)).toHaveLength(1);
      expect(example.vat ?? 0).toBeLessThanOrEqual((example.money_in ?? 0) + (example.money_out ?? 0));
      if (example.fund === FUND_DEBT) expect(example.partner, example.content).not.toBe("");
      if (example.doc_type === DOC.invoice) expect(example.invoice, example.content).not.toBe("");
      if (group && ([KIND.purchase, KIND.expense, KIND.asset] as string[]).includes(group.kind)) expect(example.doc_type, example.content).not.toBe("");
    }
    // The examples show credit sales and the collection of the debt, so the pairing is visible to the user.
    expect(SPEC.examples.some((e) => e.fund === FUND_DEBT && e.money_in !== null)).toBe(true);
    expect(SPEC.examples.some((e) => e.group === "Khách trả nợ, đặt cọc, ứng trước")).toBe(true);
  });

  it("SK6: danh sách trang trong JSON khớp với file, đúng thứ tự", () => {
    expect(SPEC.sheets.map((s) => s.name)).toEqual(ALL_SHEETS);
    expect(WORKBOOK.worksheets.map((ws) => ws.name)).toEqual(ALL_SHEETS);
  });

  it("SK7: mục \"Ghi thế nào\": nhóm có thật, chiều Thu/Chi đúng, không trích văn bản pháp luật nào chưa có trong legal_basis", () => {
    const special = new Set(["Nhóm Doanh thu đúng ngành", "Trang Tổng hợp", "Chưa ghi được"]);
    expect(SPEC.situations.length).toBeGreaterThanOrEqual(6);
    for (const family of SPEC.situations) {
      expect(family.items.length, family.title).toBeGreaterThan(0);
      const seen = new Set<string>(); // the tools page uses the text as a key inside one family
      for (const item of family.items) {
        expect(seen.has(item.when), item.when).toBe(false);
        seen.add(item.when);
        expect(item.note.length, item.when).toBeGreaterThan(0);
        if (special.has(item.group)) {
          if (item.group === "Nhóm Doanh thu đúng ngành") expect(["Thu", "Chi"]).toContain(item.side);
          else expect(item.side).toBe("–");
        } else {
          const group = NAMED.find((g) => g.name === item.group);
          expect(group, `${item.when} → ${item.group}`).toBeDefined();
          expect(["Thu", "Chi"]).toContain(item.side);
        }
        // Law numbers and article numbers belong to notes with sources, not to the how-to table.
        expect(`${item.when} ${item.note}`, item.when).not.toMatch(/\d+\/\d{4}\/|Điều \d|Nghị định|Thông tư|Luật /);
      }
    }
    // The families the owner asked about: different kinds of goods.
    const ids = SPEC.situations.map((family) => family.id);
    for (const id of ["chung", "ban-le", "an-uong", "dich-vu", "san-xuat", "vat-lieu-xay-dung", "ban-online", "chua-ghi-duoc"]) expect(ids).toContain(id);
  });

  it("SK8: nguồn pháp lý: chỉ trang chính thức; mục đã đối chiếu có điều, khoản và ngày", () => {
    for (const basis of SPEC.legal_basis) {
      expect(isOfficialSourceUrl(basis.url), basis.doc_number).toBe(true);
      if (basis.verified_against_original) {
        expect(basis.article, basis.doc_number).not.toBe("");
        expect(basis.checked_at, basis.doc_number).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it("SK8b: lưu ý ghi sổ không có luật; lưu ý thuế, bảo hiểm, lương đều ghi nguồn trong ngoặc", () => {
    expect(SPEC.notes.length).toBeGreaterThan(5);
    for (const note of SPEC.notes) expect(note, note.slice(0, 40)).not.toMatch(/Nghị định|Thông tư|Luật |Nghị quyết|Điều \d/);
    expect(SPEC.legal_notes.length).toBeGreaterThan(5);
    for (const note of SPEC.legal_notes) expect(note, note.slice(0, 40)).toMatch(/\([^)]*(Luật|Nghị định|Nghị quyết|Thông tư)[^)]*\)/);
  });

  it("SK9: chỗ chưa chắc nằm trong todo_for_reviewer, không bịa vào nội dung", () => {
    const todo = SPEC.todo_for_reviewer.join("\n");
    // Still open: the interest group, goods on consignment, netting of debts, depreciation, and the dates of the 2027 change.
    for (const word of ["lãi tiền gửi", "ký gửi", "bù trừ", "khấu hao", "01/01/2027", "NC-049", "NC-055"]) {
      expect(todo.toLowerCase(), word).toContain(word.toLowerCase());
    }
  });
});

describe("buildLedgerWorkbook", () => {
  it("SK10: trang Thiết lập liệt kê đủ quỹ, số dư đầu năm, nhóm với Kiểu, cờ được trừ và tỷ lệ", () => {
    const setup = sheet(SHEETS.setup);
    expect(setup.getCell(LAYOUT.setup.year).value).toBe(2026);
    expect(setup.getCell(LAYOUT.setup.vatMethod).value).toBe(VAT_DEDUCTION);
    LAYOUT.setup.fundRows.forEach((row, i) => expect(setup.getCell(row, 1).value ?? null).toBe(SPEC.funds[i] ?? null));
    expect(setup.getCell(LAYOUT.setup.debtRow, 1).value).toBe(FUND_DEBT);
    SPEC.income_groups.forEach((group, i) => {
      const row = LAYOUT.setup.incomeFirst + i;
      expect(setup.getCell(row, 1).value ?? "").toBe(group.name);
      expect(setup.getCell(row, 2).value).toBe("Thu");
      expect(setup.getCell(row, 3).value).toBe(group.kind);
      expect(setup.getCell(row, 5).value ?? null).toBe(group.vat_direct_rate ?? null);
      expect(setup.getCell(row, 6).value ?? null).toBe(group.cit_rate ?? null);
    });
    SPEC.expense_groups.forEach((group, i) => {
      const row = LAYOUT.setup.expenseFirst + i;
      expect(setup.getCell(row, 1).value ?? "").toBe(group.name);
      expect(setup.getCell(row, 2).value).toBe("Chi");
      expect(setup.getCell(row, 3).value).toBe(group.kind);
      expect(setup.getCell(row, 4).value).toBe(group.deductible === false ? NO : YES);
    });
    expect(setup.getCell(LAYOUT.setup.expenseLast, 2).value).toBe("Chi");
    // The two groups the transfer check relies on exist.
    expect(NAMED.map((g) => g.name)).toEqual(expect.arrayContaining([TRANSFER_IN_GROUP, TRANSFER_OUT_GROUP]));
  });

  it("SK11: nhật ký có đủ cột; danh sách chọn trỏ đúng; ô nhập là số ≥ 0; ngày là ngày", () => {
    const journal = sheet(SHEETS.journal);
    JOURNAL_HEADERS.forEach((label, i) => {
      expect(journal.getCell(LAYOUT.journal.header, i + 1).value).toBe(label);
    });
    const { first, last } = LAYOUT.journal;
    const model = validations(journal);
    expect(model[`D${first}:D${last}`].formulae[0]).toBe(`'${SHEETS.setup}'!$A$${LAYOUT.setup.incomeFirst}:$A$${LAYOUT.setup.expenseLast}`);
    expect(model[`H${first}:H${last}`].formulae[0]).toBe(`'${SHEETS.setup}'!$A$${LAYOUT.setup.fundFirst}:$A$${LAYOUT.setup.fundLast}`);
    expect(model[`I${first}:I${last}`].formulae[0]).toBe(`"${Object.values(DOC).join(",")}"`);
    expect(model[`E${first}:G${last}`].type).toBe("decimal");
    expect(model[`A${first}:A${last}`].type).toBe("date");
    // The Setup lists
    const setupModel = validations(sheet(SHEETS.setup));
    expect(setupModel[`C${LAYOUT.setup.incomeFirst}:C${LAYOUT.setup.incomeLast}`].formulae[0]).toBe(`"${INCOME_KINDS.join(",")}"`);
    expect(setupModel[`C${LAYOUT.setup.expenseFirst}:C${LAYOUT.setup.expenseLast}`].formulae[0]).toBe(`"${EXPENSE_KINDS.join(",")}"`);
    expect(setupModel[LAYOUT.setup.vatMethod].formulae[0]).toBe(`"${VAT_DEDUCTION},${VAT_DIRECT}"`);
  });

  it("SK12: mỗi dòng nhật ký có Kiểu, tồn quỹ, lỗi, nhắc nhở, và các cột phụ ẩn; không có công thức ngoài dòng cuối", () => {
    const journal = sheet(SHEETS.journal);
    const { first, last } = LAYOUT.journal;
    for (const row of [first, first + 1, last]) {
      expect(formulaOf(journal, `M${row}`), `M${row}`).toContain("MATCH");
      const balance = formulaOf(journal, `N${row}`);
      expect(balance).toContain(`SUMIFS($E$${first}:$E${row},$H$${first}:$H${row},$H${row})`);
      expect(balance).toContain(`SUMIFS($F$${first}:$F${row},$H$${first}:$H${row},$H${row})`);
      expect(formulaOf(journal, `O${row}`), `O${row}`).not.toBe("");
      expect(formulaOf(journal, `P${row}`), `P${row}`).not.toBe("");
      for (const column of ["Q", "R", "S", "T", "U", "V"]) expect(formulaOf(journal, `${column}${row}`), `${column}${row}`).not.toBe("");
    }
    for (const column of ["Q", "R", "S", "T", "U", "V"]) expect(journal.getColumn(column).hidden, column).toBe(true);
    expect(formulaOf(journal, `U${first}`), "U5").toContain("COUNTIF");
    expect(formulaOf(journal, `U${last}`), "U last").toContain("MAX");
    for (const column of ["M", "N", "O", "P"]) expect(journal.getColumn(column).hidden ?? false, column).toBe(false);
    expect(formulaOf(journal, `M${last + 1}`)).toBe("");
  });

  it("SK13: trang Tổng hợp có công thức cho 12 tháng và cả năm ở mọi chỉ tiêu", () => {
    const summary = sheet(SHEETS.summary);
    const s = LAYOUT.summary;
    const rows = [
      s.totalIn, s.totalOut, s.net, s.fundFirst, s.totalMoney, s.receivable, s.payable, s.stockUsed, s.revenue, s.otherIncome,
      s.stockOpen, s.purchases, s.stockClose, s.cogs, s.opex, s.vatCost, s.profit, s.nonDocs, s.nonGroups, s.profitTax,
      s.vatOut, s.vatIn, s.vatNotDeductible, s.vatDeduction, s.vatDirect, s.vatPayable,
      s.incomeDetailFirst, s.incomeDetailLast, s.incomeTotal, s.expenseDetailFirst, s.expenseDetailLast, s.expenseTotal,
    ];
    for (const row of rows) {
      for (const column of ["B", "M", "N"]) expect(formulaOf(summary, `${column}${row}`), `${column}${row}`).not.toBe("");
    }
    expect(s.incomeDetailLast - s.incomeDetailFirst).toBe(LAYOUT.setup.incomeLast - LAYOUT.setup.incomeFirst);
    expect(s.expenseDetailLast - s.expenseDetailFirst).toBe(LAYOUT.setup.expenseLast - LAYOUT.setup.expenseFirst);
    expect(formulaOf(summary, `B${s.revenue}`)).toContain(`"${KIND.revenue}"`);
    // Hàng tồn kho cuối tháng: ô nhập của người dùng, nền vàng, không khóa.
    for (const column of ["B", "M"]) expect(isLocked(summary.getCell(`${column}${s.stockInput}`))).toBe(false);
    expect(isLocked(summary.getCell(`B${s.revenue}`))).toBe(true);
  });

  it("SK13b: trang Công nợ có đủ dòng, mỗi dòng tra tên từ cột phụ của Nhật ký, có dòng cộng và dòng đối chiếu", () => {
    const ws = sheet(SHEETS.debts);
    const D = LAYOUT.debts;
    expect(D.last - D.first + 1).toBe(DEBT_ROWS);
    for (const row of [D.first, D.first + 1, D.last]) {
      expect(formulaOf(ws, `B${row}`), `B${row}`).toContain("MATCH");
      for (const column of ["C", "D", "E", "F", "G", "H"]) expect(formulaOf(ws, `${column}${row}`), `${column}${row}`).not.toBe("");
    }
    for (const column of ["C", "D", "E", "F", "G", "H"]) {
      for (const row of [D.total, D.blank, D.all]) expect(formulaOf(ws, `${column}${row}`), `${column}${row}`).not.toBe("");
    }
    expect(formulaOf(ws, `E${D.diff}`)).toContain(`'${SHEETS.summary}'!$N$${LAYOUT.summary.receivable}`);
    expect(formulaOf(ws, `H${D.diff}`)).toContain(`'${SHEETS.summary}'!$N$${LAYOUT.summary.payable}`);
    expect(ws.autoFilter).toBeTruthy();
  });

  it("SK14: mọi công thức tham chiếu trang khác đều đặt tên trang trong dấu nháy", () => {
    for (const ws of WORKBOOK.worksheets) {
      if (ws.name === SHEETS.journal) continue; // 3.000 dòng giống nhau, đã kiểm ở SK12; kiểm 2 dòng đầu ở đây
      ws.eachRow((row) => {
        row.eachCell((cell) => {
          const text = formulaOf(ws, cell.address);
          for (const name of Object.values(SHEETS)) {
            const unquoted = text.split(`'${name}'!`).join("").includes(`${name}!`);
            expect(unquoted, `${ws.name}!${cell.address}`).toBe(false);
          }
        });
      });
    }
    const journal = sheet(SHEETS.journal);
    for (let row = LAYOUT.journal.first; row <= LAYOUT.journal.first + 1; row++) {
      journal.getRow(row).eachCell((cell) => {
        const text = formulaOf(journal, cell.address);
        for (const name of Object.values(SHEETS)) expect(text.split(`'${name}'!`).join("").includes(`${name}!`), cell.address).toBe(false);
      });
    }
  });

  it("SK15: công thức không quá dài với Excel (8.192 ký tự; chữ trong công thức tối đa 255) và không dùng hàm Excel mới (XLOOKUP, FILTER, LET...)", () => {
    const banned = /\b(XLOOKUP|XMATCH|FILTER|UNIQUE|SORT|LET|LAMBDA|SEQUENCE|TEXTJOIN|IFS|SWITCH|CONCAT|MAXIFS|MINIFS)\(/;
    for (const ws of WORKBOOK.worksheets) {
      const rows = ws.name === SHEETS.journal ? [LAYOUT.journal.first, LAYOUT.journal.last] : null;
      ws.eachRow((row) => {
        if (rows && !rows.includes(row.number) && row.number > LAYOUT.journal.header) return;
        row.eachCell((cell) => {
          const text = formulaOf(ws, cell.address);
          if (!text) return;
          expect(text.length, `${ws.name}!${cell.address}`).toBeLessThan(8000);
          expect(banned.test(text), `${ws.name}!${cell.address}`).toBe(false);
          // Excel refuses a text value longer than 255 characters inside a formula.
          for (const literal of text.matchAll(/"((?:[^"]|"")*)"/g)) {
            expect(literal[1].length, `${ws.name}!${cell.address}`).toBeLessThanOrEqual(255);
          }
        });
      });
    }
  });

  it("SK16: các trang tính đều khóa công thức (không mật khẩu); ô người dùng gõ vào thì mở khóa", () => {
    for (const name of [SHEETS.setup, SHEETS.journal, SHEETS.check, SHEETS.summary, SHEETS.debts, SPEC.cit_rate_sheet.sheet]) {
      expect(isProtected(sheet(name)), name).toBe(true);
    }
    const journal = sheet(SHEETS.journal);
    const { first, last } = LAYOUT.journal;
    for (const row of [first, first + 10, last]) {
      for (let column = 1; column <= 12; column++) expect(isLocked(journal.getCell(row, column)), `nhật ký ${row}/${column}`).toBe(false);
      for (let column = 13; column <= 22; column++) expect(isLocked(journal.getCell(row, column)), `nhật ký ${row}/${column}`).toBe(true);
    }
    const setup = sheet(SHEETS.setup);
    for (const address of [LAYOUT.setup.company, LAYOUT.setup.year, LAYOUT.setup.vatMethod, LAYOUT.setup.openStock, LAYOUT.setup.cashLimit]) {
      expect(isLocked(setup.getCell(address)), address).toBe(false);
    }
    expect(isLocked(setup.getCell(LAYOUT.setup.debtRow, 1))).toBe(true);
    const check = sheet(SHEETS.check);
    expect(isLocked(check.getCell(LAYOUT.check.fundFirst, 3))).toBe(false);
    expect(isLocked(check.getCell(LAYOUT.check.lookupName, 2))).toBe(false);
    expect(isLocked(check.getCell(LAYOUT.check.errors, 2))).toBe(true);
  });

  it("SK17: file ghi ra được và đọc lại đủ các trang", async () => {
    const buffer = await WORKBOOK.xlsx.writeBuffer();
    expect(buffer.byteLength).toBeGreaterThan(20_000);
    const { default: Excel } = await import("exceljs");
    const reread = new Excel.Workbook();
    await reread.xlsx.load(buffer);
    expect(reread.worksheets.map((ws) => ws.name)).toEqual(ALL_SHEETS);
  });

  it("SK18: trang sổ theo mẫu có mã mẫu, dòng ban hành, đủ cột và dòng cộng", () => {
    expect(SPEC.forms.map((form) => form.code)).toEqual(["S1-DNSN", "S2-DNSN", "S3-DNSN", "S4-DNSN"]);
    for (const form of SPEC.forms) {
      const ws = sheet(form.sheet);
      const layout = formLayout(form, SPEC.form_rows);
      const texts: string[] = [];
      ws.getRow(1).eachCell((cell) => texts.push(String(cell.value)));
      expect(texts, form.code).toContain(`Mẫu số ${form.code}`);
      let issue = "";
      ws.getRow(2).eachCell((cell) => {
        if (typeof cell.value === "string") issue = cell.value;
      });
      expect(issue).toContain("132/2018/TT-BTC");
      form.columns.forEach((column, i) => {
        expect(ws.getCell(layout.subHeader, i + 1).value, `${form.code} cột ${i + 1}`).toBe(column.label);
        const total = formulaOf(ws, ws.getCell(layout.total, i + 1).address);
        if (column.kind === "money" && column.total) {
          expect(total).toContain(`${layout.first}:`);
          expect(total).toContain(`${layout.last})`);
        } else {
          expect(total).toBe("");
        }
      });
      expect(layout.opening !== null).toBe(form.balances);
    }
  });

  it("SK19: trang thuế TNDN theo % doanh thu có đủ 6 tỷ lệ của Nghị định 320/2025, nhóm Doanh thu tự lấy từ sổ", () => {
    const calc = SPEC.cit_rate_sheet;
    expect(calc.rates.map((r) => r.rate)).toEqual([0.003, 0.012, 0.015, 0.04, 0.04, 0.005]);
    const ws = sheet(calc.sheet);
    const layout = citRateLayout(SPEC);
    expect(layout.slots).toBe(SPEC.income_groups.filter((g) => g.kind === KIND.revenue).length);
    for (let i = 0; i < layout.slots; i++) {
      const row = layout.first + i;
      expect(formulaOf(ws, `B${row}`), `B${row}`).toContain(`$F$${LAYOUT.setup.incomeFirst + i}`);
      expect(formulaOf(ws, `C${row}`), `C${row}`).toContain(`'${SHEETS.summary}'!$N$${LAYOUT.summary.incomeDetailFirst + i}`);
      expect(formulaOf(ws, `D${row}`)).toBe(`ROUND(B${row}*C${row},0)`);
    }
    expect(formulaOf(ws, `D${layout.total}`)).toBe(`SUM(D${layout.first}:D${layout.other})`);
    // Bảng đối chiếu: 6 dòng, đúng tỷ lệ
    calc.rates.forEach((rate, i) => {
      const row = layout.refFirst + i;
      expect(ws.getCell(row, 1).value).toBe(rate.group);
      expect(ws.getCell(row, 2).value).toBe(rate.rate);
    });
  });

  it("SK20: tô màu và nhắc dòng chi tiền mặt từ 5 triệu đồng, kể cả cộng các lần mua cùng người trong ngày (Nghị định 320/2025 Điều 9)", () => {
    expect(CASH_LIMIT).toBe(5_000_000);
    const journal = sheet(SHEETS.journal);
    const { first, last } = LAYOUT.journal;
    const list = (journal as unknown as { conditionalFormattings: { ref: string; rules: { formulae?: string[] }[] }[] }).conditionalFormattings;
    const rule = list.find((cf) => cf.ref === `F${first}:F${last}`);
    expect(rule).toBeDefined();
    expect(rule!.rules[0].formulae?.[0] ?? "").toContain(`$R${first}=1`);
    const flag = formulaOf(journal, `R${first}`);
    expect(flag).toContain(`'${SHEETS.setup}'!$B$23`);
    expect(flag).toContain(`SUMIFS($F$${first}:$F$${last},$K$${first}:$K$${last},$K${first},$A$${first}:$A$${last},$A${first}`);
    expect(LAYOUT.setup.cashLimit).toBe("B23");
    expect(sheet(SHEETS.setup).getCell(LAYOUT.setup.cashLimit).value).toBe(CASH_LIMIT);
  });

  it("SK21: trang tính thuế TNCN dùng giảm trừ và biểu thuế của Luật 109/2025", () => {
    const pit = SPEC.pit_sheet;
    expect(pit.self_deduction).toBe(15_500_000);
    expect(pit.dependant_deduction).toBe(6_200_000);
    expect(pit.brackets.map((b) => b.rate)).toEqual([0.05, 0.1, 0.2, 0.3, 0.35]);
    expect(progressiveTaxFormula("X", pit.brackets)).toBe(
      "IF(X<=10000000,X*0.05-0,IF(X<=30000000,X*0.1-500000,IF(X<=60000000,X*0.2-3500000,IF(X<=100000000,X*0.3-9500000,X*0.35-14500000))))",
    );
    const ws = sheet(pit.sheet);
    const layout = pitLayout(SPEC);
    expect(formulaOf(ws, `F${layout.first}`)).toContain(`$E${layout.first}`);
    expect(formulaOf(ws, `F${layout.last}`)).not.toBe("");
  });
});
