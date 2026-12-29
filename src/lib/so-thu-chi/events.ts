import { FUND_DEBT, KIND, VAT_DIRECT, type LedgerCore } from "./common";
import { newId, type Book, type BookEntry } from "./book";

// The "việc" the user can record. Each one is a plain event with the group, the side and the fund filled in,
// so nobody has to know what a "Kiểu" is.

export type EventId =
  | "ban-thu-ngay"
  | "ban-chiu"
  | "khach-tra"
  | "thu-khac"
  | "gop-von"
  | "nhap-hang"
  | "chi-phi"
  | "luong"
  | "tra-nguoi-ban"
  | "nop-thue"
  | "mua-tai-san"
  | "rut-von"
  | "chuyen-quy";

export type EventDef = {
  id: EventId;
  side: "in" | "out" | "move";
  icon: string;
  title: string;
  hint: string;
  /** Which group names the user may pick. One name = no choice shown. */
  groups: (spec: LedgerCore, book: Book) => string[];
  /** Label of a group chip, when it should read differently from the group name. */
  groupLabel?: Record<string, string>;
  partner: "no" | "optional" | "required";
  partnerLabel?: string;
  /** The user can say "not paid yet" (credit). "always": the event is always on credit. */
  credit?: "choice" | "always";
  /** Show the choice of the fund. */
  fund: boolean;
  /** Show the invoice and VAT section. */
  papers: boolean;
  /** Which people the partner list suggests: customers who owe, suppliers we owe, or everybody. */
  suggest?: "customers" | "suppliers";
};

const REVENUE = (spec: LedgerCore) => spec.income_groups.filter((g) => g.name && g.kind === KIND.revenue).map((g) => g.name);
const OF_KIND = (spec: LedgerCore, kind: string) => [...spec.income_groups, ...spec.expense_groups].filter((g) => g.name && g.kind === kind).map((g) => g.name);

export const G = {
  collect: "Khách trả nợ, đặt cọc, ứng trước",
  otherIncome: "Thu khác",
  capital: "Chủ sở hữu góp vốn",
  loan: "Tiền đi vay",
  purchase: "Mua hàng hóa, nguyên vật liệu",
  wage: "Lương, tiền công nhân viên",
  ownerWage: "Lương chủ DNTN, chủ TNHH một thành viên",
  insurance: "Bảo hiểm cho người lao động",
  pit: "Thuế TNCN khấu trừ của nhân viên, nộp thay",
  payDebt: "Trả nợ, đặt cọc cho nhà cung cấp",
  tax: "Nộp thuế GTGT, TNDN",
  fine: "Tiền phạt, tiền chậm nộp",
  asset: "Mua tài sản giá trị lớn",
  draw: "Chủ sở hữu rút vốn, chia lợi nhuận",
  repay: "Trả nợ gốc vay",
  transferOut: "Chuyển tiền nội bộ đi",
  transferIn: "Nhận tiền chuyển nội bộ",
} as const;

const WAGE_GROUPS: string[] = [G.wage, G.ownerWage, G.insurance, G.pit];

export const EVENTS: EventDef[] = [
  {
    id: "ban-thu-ngay",
    side: "in",
    icon: "🛒",
    title: "Bán hàng, thu tiền luôn",
    hint: "Khách trả ngay",
    groups: (spec) => REVENUE(spec),
    partner: "optional",
    partnerLabel: "Tên khách (không bắt buộc)",
    fund: true,
    papers: true,
  },
  {
    id: "ban-chiu",
    side: "in",
    icon: "📝",
    title: "Bán chịu",
    hint: "Khách chưa trả tiền",
    groups: (spec) => REVENUE(spec),
    partner: "required",
    partnerLabel: "Tên khách",
    credit: "always",
    fund: false,
    papers: true,
  },
  {
    id: "khach-tra",
    side: "in",
    icon: "🤝",
    title: "Khách trả nợ hoặc đặt cọc",
    hint: "Tiền khách đưa thêm",
    groups: () => [G.collect],
    partner: "required",
    partnerLabel: "Tên khách",
    fund: true,
    papers: false,
    suggest: "customers",
  },
  {
    id: "thu-khac",
    side: "in",
    icon: "💰",
    title: "Thu khác",
    hint: "Bán đồ cũ, lãi gửi, được bồi thường",
    groups: () => [G.otherIncome],
    partner: "no",
    fund: true,
    papers: false,
  },
  {
    id: "gop-von",
    side: "in",
    icon: "🏦",
    title: "Góp vốn hoặc đi vay",
    hint: "Tiền vào công ty, chưa phải bán hàng",
    groups: () => [G.capital, G.loan],
    groupLabel: { [G.capital]: "Góp vốn", [G.loan]: "Đi vay" },
    partner: "optional",
    partnerLabel: "Người góp hoặc cho vay (không bắt buộc)",
    fund: true,
    papers: false,
  },
  {
    id: "nhap-hang",
    side: "out",
    icon: "📦",
    title: "Nhập hàng, mua nguyên liệu",
    hint: "Hàng để bán lại hoặc làm ra sản phẩm",
    groups: () => [G.purchase],
    partner: "optional",
    partnerLabel: "Tên người bán (không bắt buộc)",
    credit: "choice",
    fund: true,
    papers: true,
  },
  {
    id: "chi-phi",
    side: "out",
    icon: "🧾",
    title: "Chi phí",
    hint: "Thuê nhà, điện nước, ship, quảng cáo...",
    groups: (spec) => OF_KIND(spec, KIND.expense).filter((name) => !WAGE_GROUPS.includes(name)),
    partner: "optional",
    partnerLabel: "Trả cho ai (không bắt buộc)",
    credit: "choice",
    fund: true,
    papers: true,
  },
  {
    id: "luong",
    side: "out",
    icon: "👥",
    title: "Lương, bảo hiểm, thuế TNCN",
    hint: "Trả người làm",
    groups: () => WAGE_GROUPS,
    groupLabel: {
      [G.wage]: "Lương nhân viên",
      [G.ownerWage]: "Lương chủ doanh nghiệp tư nhân, chủ TNHH một thành viên",
      [G.insurance]: "Bảo hiểm cho người lao động",
      [G.pit]: "Thuế TNCN nộp thay nhân viên",
    },
    partner: "optional",
    partnerLabel: "Tên người nhận (không bắt buộc)",
    fund: true,
    papers: false,
  },
  {
    id: "tra-nguoi-ban",
    side: "out",
    icon: "↩️",
    title: "Trả tiền cho người bán",
    hint: "Trả nợ mua chịu, đặt cọc, ứng trước",
    groups: () => [G.payDebt],
    partner: "required",
    partnerLabel: "Tên người bán",
    fund: true,
    papers: false,
    suggest: "suppliers",
  },
  {
    id: "nop-thue",
    side: "out",
    icon: "🏛️",
    title: "Nộp thuế",
    hint: "Nộp vào ngân sách",
    groups: () => [G.tax, G.fine],
    groupLabel: { [G.tax]: "Thuế GTGT, TNDN", [G.fine]: "Tiền phạt, tiền chậm nộp" },
    partner: "no",
    fund: true,
    papers: false,
  },
  {
    id: "mua-tai-san",
    side: "out",
    icon: "🛠️",
    title: "Mua máy móc, xe, thiết bị lớn",
    hint: "Dùng lâu dài",
    groups: () => [G.asset],
    partner: "optional",
    partnerLabel: "Tên người bán (không bắt buộc)",
    credit: "choice",
    fund: true,
    papers: true,
  },
  {
    id: "rut-von",
    side: "out",
    icon: "🏧",
    title: "Chủ rút tiền, trả nợ vay",
    hint: "Không phải chi phí kinh doanh",
    groups: () => [G.draw, G.repay],
    groupLabel: { [G.draw]: "Chủ rút tiền dùng riêng", [G.repay]: "Trả nợ gốc vay" },
    partner: "no",
    fund: true,
    papers: false,
  },
  {
    id: "chuyen-quy",
    side: "move",
    icon: "🔁",
    title: "Chuyển tiền giữa các quỹ",
    hint: "Rút tiền ngân hàng, nộp tiền vào ngân hàng",
    groups: () => [],
    partner: "no",
    fund: false,
    papers: false,
  },
];

export const EVENT_BY_ID = new Map(EVENTS.map((event) => [event.id, event]));

/** Short names for lists on a small screen. A group not listed here keeps its own name. */
export const SHORT_GROUP: Record<string, string> = {
  [G.collect]: "Khách trả nợ, cọc",
  [G.otherIncome]: "Thu khác",
  [G.capital]: "Góp vốn",
  [G.loan]: "Đi vay",
  [G.purchase]: "Nhập hàng",
  [G.wage]: "Lương nhân viên",
  [G.ownerWage]: "Lương chủ",
  [G.insurance]: "Bảo hiểm",
  [G.pit]: "Thuế TNCN nộp thay",
  [G.payDebt]: "Trả người bán",
  [G.tax]: "Nộp thuế",
  [G.fine]: "Phạt, chậm nộp",
  [G.asset]: "Mua tài sản",
  [G.draw]: "Chủ rút tiền",
  [G.repay]: "Trả nợ vay",
  [G.transferOut]: "Chuyển quỹ đi",
  [G.transferIn]: "Chuyển quỹ về",
};
export const shortGroup = (name: string): string => SHORT_GROUP[name] ?? name;

/** What the user filled in. Everything is optional until `validate` says otherwise. */
export type EventForm = {
  event: EventId;
  date: string;
  amount: number;
  group: string;
  fund: string;
  /** For a move: the fund the money goes to. */
  toFund: string;
  credit: boolean;
  partner: string;
  content: string;
  docType: string;
  invoice: string;
  /** VAT rate as a fraction, 0 = no VAT, null = typed by hand. */
  vatRate: number | null;
  vat: number;
  note: string;
};

export function emptyForm(event: EventId, date: string): EventForm {
  return { event, date, amount: 0, group: "", fund: "", toFund: "", credit: false, partner: "", content: "", docType: "", invoice: "", vatRate: 0, vat: 0, note: "" };
}

/** VAT inside an amount that already includes it. */
export function vatInside(amount: number, rate: number): number {
  return rate > 0 ? Math.round((amount * rate) / (1 + rate)) : 0;
}

export function validate(form: EventForm, def: EventDef, book: Book): string | null {
  if (!(form.amount > 0)) return "Gõ số tiền lớn hơn 0.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) return "Chọn ngày.";
  if (Number(form.date.slice(0, 4)) !== book.year) return `Ngày phải nằm trong năm ${book.year}. Muốn ghi năm khác, đổi năm ở phần Cài đặt.`;
  if (def.side === "move") {
    if (!form.fund || !form.toFund) return "Chọn quỹ chuyển đi và quỹ nhận về.";
    if (form.fund === form.toFund) return "Quỹ chuyển đi và quỹ nhận về phải khác nhau.";
    return null;
  }
  if (def.groups.length > 0 && !form.group) return "Chọn loại.";
  const credit = def.credit === "always" || form.credit;
  if (def.fund && !credit && !form.fund) return "Chọn tiền nằm ở đâu: tiền mặt, ngân hàng, ví.";
  if ((def.partner === "required" || credit) && !form.partner.trim()) return def.partner === "required" ? "Gõ tên người này." : "Mua chịu cần ghi tên người bán.";
  if (form.vat > form.amount) return "Tiền thuế không thể lớn hơn số tiền.";
  return null;
}

/** The journal rows for one filled form: one row, or two for a move between funds. */
export function buildEntries(form: EventForm, def: EventDef, book: Book, spec: LedgerCore): BookEntry[] {
  void spec;
  const base = { date: form.date, content: form.content.trim() || undefined, note: form.note.trim() || undefined };
  if (def.side === "move") {
    const pair = newId();
    return [
      { ...base, id: newId(), group: G.transferOut, out: form.amount, fund: form.fund, pair, content: base.content ?? `Chuyển sang ${form.toFund}` },
      { ...base, id: newId(), group: G.transferIn, in: form.amount, fund: form.toFund, pair, content: base.content ?? `Nhận từ ${form.fund}` },
    ];
  }
  const credit = def.credit === "always" || form.credit;
  const direct = book.method === VAT_DIRECT;
  const entry: BookEntry = {
    ...base,
    id: newId(),
    group: form.group || def.groups(spec, book)[0],
    fund: credit ? FUND_DEBT : form.fund,
    partner: form.partner.trim() || undefined,
  };
  if (def.side === "in") entry.in = form.amount;
  else entry.out = form.amount;
  if (def.papers) {
    if (form.docType) entry.docType = form.docType;
    if (form.invoice.trim()) entry.invoice = form.invoice.trim();
    if (!direct && form.vat > 0) entry.vat = form.vat;
  }
  return [entry];
}
