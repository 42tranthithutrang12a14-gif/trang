import {
  CASH_LIMIT,
  DEFAULT_VAT_RATES,
  DOC,
  FUND_DEBT,
  KIND,
  TRANSFER_IN_GROUP,
  TRANSFER_OUT_GROUP,
  VAT_CUT_LAST_YEAR,
  VAT_DIRECT,
  VAT_DIRECT_CUT,
  type FixCode,
  type LedgerCore,
  type ReviewCode,
} from "./common";

// The ledger engine: the same rules as the Excel workbook (src/lib/so-ke-toan.ts), written as plain code.
// tests/so-ke-toan-tinh-lai.test.ts lets LibreOffice calculate the workbook and compares it with this file,
// so the app and the Excel file give the same numbers. Nothing here may import exceljs (browser bundle).

export type EngineEntry = {
  /** Date, or text "yyyy-mm-dd". Anything else is a wrong date. */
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
  note?: string;
};

export type GroupEdit = { index: number; name?: string; kind?: string; vatRate?: number | null; deductible?: boolean; reduce20?: boolean };

export type EngineConfig = {
  year: number;
  method: "Khấu trừ" | "Trực tiếp";
  /** Opening balance of the funds, by fund name. */
  openFunds: Record<string, number>;
  openStock: number;
  openReceivable: number;
  openPayable: number;
  /** Closing stock of each month, January to December. Missing or null = not counted: the month before is used. */
  stock?: (number | null)[];
  /** Edits on the group list, by position in [income groups..., expense groups...]. */
  groupEdits?: GroupEdit[];
  /** Fund names, up to 4. Default: the funds of the spec and an empty slot. The first one is cash. */
  funds?: string[];
  /** Real balance counted by the user, by fund name. */
  actual?: Record<string, number>;
  /** Name typed in the debt look-up box of the Excel Check sheet (tests only). */
  lookup?: string;
  /** Cash limit: spend from this amount on, paid in cash, may not count. */
  cashLimit?: number;
  vatRates?: number[];
};

export type EffectiveGroup = { name: string; kind: string; deductible: boolean; vatRate: number | null; income: boolean; /** The 20% cut of the direct VAT rate applies to this group (until the end of 2026). */ reduce20: boolean };

export type Series = number[];

export type RowResult = {
  /** Position of the entry in the list given to the engine. */
  index: number;
  active: boolean;
  /** 0-11 for a date inside the year, otherwise -1. */
  month: number;
  kind: string;
  /** Balance of the row's fund after this row, or null for credit rows and unknown funds. */
  balance: number | null;
  fix: FixCode[];
  review: ReviewCode[];
  cashFlag: boolean;
  /** VAT that may be deducted, with sign (a return gives a negative figure). */
  vatIn: number;
  /** Money that does not count as a cost for tax: no document, or cash from the limit. */
  weak: number;
  /** Position of the person in the debts list (1-based) when the row touches a debt. */
  partnerIndex: number | null;
};

export type Summary = {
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
};

export type PartnerRow = { name: string; sold: number; paid: number; bought: number; repaid: number };

export type Computed = {
  groups: EffectiveGroup[];
  funds: string[];
  rows: RowResult[];
  summary: Summary;
  partners: { list: PartnerRow[]; blank: PartnerRow };
  checks: {
    errorRows: number;
    reviewRows: number;
    /** Months with purchases but no stock count typed. */
    noStockMonths: number;
    /** Funds whose counted balance differs from the books. */
    fundDiff: number;
    /** Gap between money moved out and money moved in between funds. */
    transferGap: number;
    rowsUsed: number;
  };
};

const zeros = (): Series => new Array(12).fill(0);
const roundAway = (x: number) => (x < 0 ? -Math.round(-x) : Math.round(x));
const cumulative = (series: Series): Series => {
  let sum = 0;
  return series.map((value) => (sum += value));
};
const text = (value: unknown): string => (value === null || value === undefined ? "" : String(value));
const isBlank = (value: unknown) => value === null || value === undefined || value === "";
const isNum = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
/** Excel's N(): a number stays, anything else is 0. */
const n = (value: unknown): number => (isNum(value) ? value : 0);
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function effectiveGroups(spec: LedgerCore, cfg: Pick<EngineConfig, "groupEdits">): EffectiveGroup[] {
  const groups: EffectiveGroup[] = [
    ...spec.income_groups.map((g) => ({
      name: g.name,
      kind: g.kind,
      deductible: true,
      vatRate: g.vat_direct_rate ?? null,
      income: true,
      reduce20: g.vat_reduce_2026 !== false,
    })),
    ...spec.expense_groups.map((g) => ({
      name: g.name,
      kind: g.kind,
      deductible: g.deductible !== false,
      vatRate: null,
      income: false,
      reduce20: false,
    })),
  ];
  for (const edit of cfg.groupEdits ?? []) {
    const group = groups[edit.index];
    if (!group) continue;
    if (edit.name !== undefined) group.name = edit.name;
    if (edit.kind !== undefined) group.kind = edit.kind;
    if (edit.vatRate !== undefined) group.vatRate = edit.vatRate;
    if (edit.deductible !== undefined) group.deductible = edit.deductible;
    if (edit.reduce20 !== undefined) group.reduce20 = edit.reduce20;
  }
  return groups;
}

/** The four fund slots: names the user set, or the defaults of the spec. A blank name is an unused slot. */
export function fundSlots(spec: LedgerCore, cfg: Pick<EngineConfig, "funds">): string[] {
  const names = cfg.funds ?? [spec.funds[0], spec.funds[1], spec.funds[2], ""];
  return [0, 1, 2, 3].map((i) => names[i] ?? "");
}

function dateParts(value: unknown): { time: number; year: number; month: number } | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return { time: value.getTime(), year: value.getUTCFullYear(), month: value.getUTCMonth() };
  }
  if (typeof value === "string") {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (match) {
      const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      const date = new Date(time);
      if (date.getUTCMonth() === Number(match[2]) - 1) return { time, year: date.getUTCFullYear(), month: date.getUTCMonth() };
    }
  }
  return null;
}

export function computeBook(spec: LedgerCore, cfg: EngineConfig, input: (EngineEntry | null)[]): Computed {
  const groups = effectiveGroups(spec, cfg);
  const byName = new Map(groups.filter((g) => g.name).map((g) => [g.name, g]));
  const slots = fundSlots(spec, cfg);
  const funds = slots.filter(Boolean);
  const cash = funds[0];
  const limit = cfg.cashLimit ?? CASH_LIMIT;
  const rates = cfg.vatRates ?? DEFAULT_VAT_RATES;
  const direct = cfg.method === VAT_DIRECT;
  const entries = input.map((entry) => entry ?? {});
  const fundKnown = (name: string) => name === FUND_DEBT || funds.includes(name);

  // ---- per row ------------------------------------------------------------------------------
  const active = entries.map((e) => !isBlank(e.in) || !isBlank(e.out));
  const dates = entries.map((e) => dateParts(e.date));
  const kinds = entries.map((e) => (isBlank(e.group) ? "" : (byName.get(text(e.group))?.kind ?? "")));
  const isCostKind = (kind: string) => kind === KIND.purchase || kind === KIND.expense;
  const isBuyKind = (kind: string) => isCostKind(kind) || kind === KIND.asset;

  // Running balance of each fund, over all rows up to this one (dates do not matter, as in the workbook).
  const running: Record<string, number> = {};
  for (const name of funds) running[name] = cfg.openFunds[name] ?? 0;
  const balances: (number | null)[] = entries.map(() => null);
  entries.forEach((e, i) => {
    const fund = text(e.fund);
    if (!funds.includes(fund)) return;
    running[fund] += n(e.in) - n(e.out);
    if (active[i]) balances[i] = running[fund];
  });

  const cashFlag = entries.map((e, i) => {
    if (!active[i] || text(e.fund) !== cash || n(e.out) === 0) return false;
    if (n(e.out) >= limit) return true;
    const partner = text(e.partner);
    if (partner === "") return false;
    const day = dates[i]?.time;
    let total = 0;
    entries.forEach((other, j) => {
      const otherDay = dates[j]?.time;
      if (text(other.fund) === cash && same(text(other.partner), partner) && day !== undefined && otherDay === day) total += n(other.out);
    });
    return total >= limit;
  });

  const rows: RowResult[] = entries.map((e, i) => {
    const kind = kinds[i];
    const group = isBlank(e.group) ? undefined : byName.get(text(e.group));
    const docType = text(e.docType);
    const invoice = text(e.invoice);
    const partner = text(e.partner);
    const fund = text(e.fund);
    const vat = direct ? 0 : n(e.vat);
    const split = active[i] ? vat : 0;
    const vatIn = active[i] && split > 0 && isBuyKind(kind) && docType === DOC.invoice && invoice !== "" && !cashFlag[i] ? (n(e.out) > 0 ? split : -split) : 0;
    const weak =
      active[i] && isCostKind(kind) && group?.deductible !== false && (docType === "" || docType === DOC.none || (docType === DOC.invoice && invoice === "") || cashFlag[i])
        ? n(e.out) - n(e.in)
        : 0;

    const fix: FixCode[] = [];
    const review: ReviewCode[] = [];
    if (active[i]) {
      const when = dates[i];
      if (!when) fix.push("date");
      else if (when.year !== cfg.year) fix.push("dateOutside");
      if (isBlank(e.group)) fix.push("group");
      else if (kind === "") fix.push("groupUnknown");
      if (fund === "") fix.push("fundMissing");
      else if (!fundKnown(fund)) fix.push("fundUnknown");
      if (!isBlank(e.in) && !isBlank(e.out)) fix.push("both");
      const badNumber = (!isBlank(e.in) && !isNum(e.in)) || (!isBlank(e.out) && !isNum(e.out)) || (!isBlank(e.vat) && !isNum(e.vat));
      if (badNumber) fix.push("notNumber");
      else if (n(e.in) < 0 || n(e.out) < 0 || n(e.vat) < 0) fix.push("negative");
      if (n(e.vat) > 0 && n(e.vat) > n(e.in) + n(e.out)) fix.push("vatTooBig");
      if (fund === FUND_DEBT && kind !== "") {
        if (kind === KIND.revenue || kind === KIND.otherIncome || isBuyKind(kind)) {
          if (partner === "") fix.push("debtNeedsName");
        } else fix.push("debtWrongKind");
      }
      if (balances[i] !== null && (balances[i] as number) < 0) fix.push("negativeBalance");
      if (invoice !== "") {
        let count = 0;
        for (const other of entries) {
          if (same(text(other.invoice), invoice) && same(text(other.partner), partner) && n2(other.in) === n2(e.in) && n2(other.out) === n2(e.out)) count++;
        }
        if (count > 1) fix.push("duplicate");
      }

      if (cashFlag[i] && (isBuyKind(kind) || kind === KIND.payDebt)) review.push("cash");
      if (isBuyKind(kind)) {
        if (docType === "") review.push("docMissing");
        else if (docType === DOC.none) review.push("docNone");
        else if (docType === DOC.invoice && invoice === "") review.push("invoiceMissing");
      }
      if (kind === KIND.revenue && invoice === "") review.push("revenueNoInvoice");
      if (n(e.vat) > 0 && !direct) {
        const gross = n(e.in) + n(e.out);
        const fits = rates.some((rate) => Math.abs(n(e.vat) - roundAway((gross - n(e.vat)) * rate)) <= 1);
        if (!fits) review.push("vatRate");
      }
      if (direct && n(e.vat) > 0) review.push("vatIgnored");
      if (!direct && n(e.vat) > 0 && dates[i] && dates[i]!.time >= Date.UTC(VAT_CUT_LAST_YEAR + 1, 0, 1)) {
        const net = n(e.in) + n(e.out) - n(e.vat);
        const fits = (rate: number) => Math.abs(n(e.vat) - roundAway(net * rate)) <= 1;
        if (fits(0.08) && !fits(0.1) && !fits(0.05)) review.push("vat8Expired");
      }
      const placed = dates[i];
      if (placed) {
        let latest = -Infinity;
        for (let j = 0; j < i; j++) {
          const before = dates[j];
          if (before && before.time > latest) latest = before.time;
        }
        if (placed.time < latest) review.push("dateOrder");
      }
      if ((kind === KIND.collect || kind === KIND.payDebt) && partner === "") review.push("partnerMissing");
    }

    return {
      index: i,
      active: active[i],
      month: dates[i] && dates[i]!.year === cfg.year ? dates[i]!.month : -1,
      kind,
      balance: balances[i],
      fix,
      review,
      cashFlag: cashFlag[i],
      vatIn,
      weak,
      partnerIndex: null,
    };
  });

  // Debts list: people in the order of their first debt row.
  const partners = partnerBalancesOf(entries, kinds, rows);
  const order = new Map<string, number>();
  rows.forEach((row, i) => {
    const e = entries[i];
    const partner = text(e.partner);
    const debtRow = row.active && (text(e.fund) === FUND_DEBT || row.kind === KIND.collect || row.kind === KIND.payDebt);
    if (!debtRow || partner === "") return;
    const key = partner.toLowerCase();
    if (!order.has(key)) order.set(key, order.size + 1);
    row.partnerIndex = order.get(key) ?? null;
  });

  // ---- summary ------------------------------------------------------------------------------
  const summary: Summary = {
    totalIn: zeros(), totalOut: zeros(), net: zeros(), fundEnd: {}, totalMoney: zeros(), receivable: zeros(), payable: zeros(),
    stockUsed: zeros(), revenue: zeros(), otherIncome: zeros(), stockOpen: zeros(), purchases: zeros(), stockClose: zeros(), cogs: zeros(),
    opex: zeros(), vatCost: zeros(), profit: zeros(), nonDocs: zeros(), nonGroups: zeros(), profitTax: zeros(), vatOut: zeros(), vatIn: zeros(),
    vatNotDeductible: zeros(), vatDeduction: zeros(), vatDirect: zeros(), vatPayable: zeros(), incomeDetail: {}, expenseDetail: {},
  };
  const fundFlow: Record<string, Series> = {};
  for (const name of funds) fundFlow[name] = zeros();
  const recvFlow = zeros();
  const payFlow = zeros();
  for (const g of groups) {
    if (!g.name) continue;
    (g.income ? summary.incomeDetail : summary.expenseDetail)[g.name] = zeros();
  }

  rows.forEach((row, i) => {
    const e = entries[i];
    if (!row.active || row.month < 0) return;
    const month = row.month;
    const group = isBlank(e.group) ? undefined : byName.get(text(e.group));
    const kind = row.kind;
    const inn = n(e.in);
    const out = n(e.out);
    const vat = direct ? 0 : n(e.vat);
    const signedVatOut = (out > 0 ? vat : 0) - (inn > 0 ? vat : 0); // positive for money out
    const fund = text(e.fund);
    const onDebt = fund === FUND_DEBT;
    const moneyFund = fund !== "" && !onDebt;

    if (moneyFund) {
      summary.totalIn[month] += inn;
      summary.totalOut[month] += out;
      if (fund in fundFlow) fundFlow[fund][month] += inn - out;
    }
    if (onDebt && (kind === KIND.revenue || kind === KIND.otherIncome)) recvFlow[month] += inn - out;
    if (kind === KIND.collect) recvFlow[month] -= inn - out;
    if (onDebt && isBuyKind(kind)) payFlow[month] += out - inn;
    if (kind === KIND.payDebt) payFlow[month] -= out - inn;

    const deductibleVat = row.vatIn;
    const netIncome = inn - out + signedVatOut; // money in minus money out, VAT taken out
    if (kind === KIND.revenue) summary.revenue[month] += netIncome;
    if (kind === KIND.otherIncome) summary.otherIncome[month] += netIncome;
    if (kind === KIND.purchase) summary.purchases[month] += out - inn - deductibleVat;
    if (kind === KIND.expense) summary.opex[month] += out - inn - deductibleVat;
    if (kind === KIND.revenue || kind === KIND.otherIncome) summary.vatOut[month] += -signedVatOut;
    summary.vatIn[month] += deductibleVat;
    if (isBuyKind(kind)) summary.vatNotDeductible[month] += signedVatOut - deductibleVat;
    summary.nonDocs[month] += row.weak;
    if (group && !isBlank(e.group)) {
      if (group.income) summary.incomeDetail[text(e.group)][month] += netIncome;
      else summary.expenseDetail[text(e.group)][month] += out - inn - deductibleVat;
    }
  });

  for (const name of funds) {
    summary.fundEnd[name] = cumulative(fundFlow[name]).map((value) => value + (cfg.openFunds[name] ?? 0));
  }
  summary.totalMoney = zeros().map((_, i) => funds.reduce((sum, name) => sum + summary.fundEnd[name][i], 0));
  summary.net = summary.totalIn.map((value, i) => value - summary.totalOut[i]);
  summary.receivable = cumulative(recvFlow).map((value) => value + cfg.openReceivable);
  summary.payable = cumulative(payFlow).map((value) => value + cfg.openPayable);

  // Stock: a month left blank keeps the figure of the month before.
  let stock = cfg.openStock;
  for (let i = 0; i < 12; i++) {
    summary.stockOpen[i] = stock;
    const typed = cfg.stock?.[i];
    if (typed !== null && typed !== undefined) stock = typed;
    summary.stockUsed[i] = stock;
    summary.stockClose[i] = stock;
    summary.cogs[i] = summary.stockOpen[i] + summary.purchases[i] - summary.stockClose[i];
  }

  for (let i = 0; i < 12; i++) {
    if (direct) {
      summary.vatDirect[i] = roundAway(
        groups
          .filter((g) => g.income && g.kind === KIND.revenue && g.name)
          .reduce((sum, g) => sum + (g.vatRate ?? 0) * (cfg.year <= VAT_CUT_LAST_YEAR && g.reduce20 ? 1 - VAT_DIRECT_CUT : 1) * summary.incomeDetail[g.name][i], 0),
      );
    }
    summary.vatCost[i] = direct ? summary.vatDirect[i] : 0;
    summary.profit[i] = summary.revenue[i] + summary.otherIncome[i] - summary.cogs[i] - summary.opex[i] - summary.vatCost[i];
    summary.nonGroups[i] = groups
      .filter((g) => !g.income && g.name && !g.deductible && (g.kind === KIND.expense || g.kind === KIND.purchase))
      .reduce((sum, g) => sum + summary.expenseDetail[g.name][i], 0);
    summary.profitTax[i] = summary.profit[i] + summary.nonDocs[i] + summary.nonGroups[i];
    if (direct) {
      summary.vatOut[i] = 0;
      summary.vatIn[i] = 0;
      summary.vatNotDeductible[i] = 0;
    }
    summary.vatDeduction[i] = summary.vatOut[i] - summary.vatIn[i];
    summary.vatPayable[i] = direct ? summary.vatDirect[i] : summary.vatDeduction[i];
  }

  // ---- checks -------------------------------------------------------------------------------
  const outRow = groups.find((g) => g.name === TRANSFER_OUT_GROUP);
  const inRow = groups.find((g) => g.name === TRANSFER_IN_GROUP);
  let transferGap = 0;
  if (outRow?.name && inRow?.name) {
    const total = (name: string, side: "in" | "out") =>
      entries.reduce((sum, e, i) => (rows[i].active && text(e.group) === name ? sum + (side === "in" ? n(e.in) - n(e.out) : n(e.out) - n(e.in)) : sum), 0);
    transferGap = Math.round(Math.abs(total(outRow.name, "out") - total(inRow.name, "in")));
  }
  const bookEnd = (name: string) => (cfg.openFunds[name] ?? 0) + entries.reduce((sum, e, i) => (rows[i].active && text(e.fund) === name ? sum + n(e.in) - n(e.out) : sum), 0);
  const fundDiff = funds.filter((name) => cfg.actual && name in cfg.actual && cfg.actual[name] !== bookEnd(name)).length;
  const noStockMonths = summary.purchases.filter((value, month) => value > 0 && (cfg.stock?.[month] === null || cfg.stock?.[month] === undefined)).length;

  return {
    groups,
    funds,
    rows,
    summary,
    partners,
    checks: {
      errorRows: rows.filter((row) => row.fix.length > 0).length,
      reviewRows: rows.filter((row) => row.review.length > 0).length,
      noStockMonths,
      fundDiff,
      transferGap,
      rowsUsed: rows.filter((row) => row.active).length,
    },
  };
}

/** Equal for the duplicate check: blank equals blank, numbers compare as numbers. */
function n2(value: unknown): string {
  return isBlank(value) ? "" : String(value);
}

function partnerBalancesOf(entries: EngineEntry[], kinds: string[], rows: RowResult[]): { list: PartnerRow[]; blank: PartnerRow } {
  const list: PartnerRow[] = [];
  const index = new Map<string, PartnerRow>();
  const blank: PartnerRow = { name: "", sold: 0, paid: 0, bought: 0, repaid: 0 };
  entries.forEach((entry, i) => {
    if (!rows[i].active) return;
    const kind = kinds[i];
    const inn = n(entry.in);
    const out = n(entry.out);
    const onDebt = text(entry.fund) === FUND_DEBT;
    // Only rows that touch a debt count: a credit sale or purchase, a payment of a debt, a deposit.
    if (!(onDebt || kind === KIND.collect || kind === KIND.payDebt)) return;
    let row = blank;
    const name = text(entry.partner);
    if (name !== "") {
      const key = name.toLowerCase();
      let found = index.get(key);
      if (!found) {
        found = { name, sold: 0, paid: 0, bought: 0, repaid: 0 };
        index.set(key, found);
        list.push(found);
      }
      row = found;
    }
    if (onDebt && (kind === KIND.revenue || kind === KIND.otherIncome)) row.sold += inn - out;
    if (kind === KIND.collect) row.paid += inn - out;
    if (onDebt && isBuy(kind)) row.bought += out - inn;
    if (kind === KIND.payDebt) row.repaid += out - inn;
  });
  return { list, blank };
}

function isBuy(kind: string): boolean {
  return kind === KIND.purchase || kind === KIND.expense || kind === KIND.asset;
}
