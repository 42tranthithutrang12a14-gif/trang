"use client";

import { useMemo, useState } from "react";
import { DOC, FUND_DEBT, type LedgerCore } from "@/lib/so-thu-chi/common";
import type { Book, BookEntry } from "@/lib/so-thu-chi/book";
import type { RowResult } from "@/lib/so-thu-chi/engine";
import { shortGroup } from "@/lib/so-thu-chi/events";
import { FIX_FRIENDLY, HIDDEN_REVIEW, REVIEW_FRIENDLY } from "@/lib/so-thu-chi/friendly";
import { Chip, Field, Money, MoneyInput, Sheet, inputClass } from "./ui";

export type JournalRow = { entry: BookEntry; row: RowResult };
export type JournalFilter = "all" | "attention" | "debt";

function dayLabel(date: string, todayText: string): string {
  if (date === todayText) return "Hôm nay";
  const [y, m, d] = date.split("-").map(Number);
  const when = new Date(Date.UTC(y, m - 1, d));
  const yesterday = new Date(Date.UTC(Number(todayText.slice(0, 4)), Number(todayText.slice(5, 7)) - 1, Number(todayText.slice(8, 10)) - 1));
  if (when.getTime() === yesterday.getTime()) return "Hôm qua";
  const weekday = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"][when.getUTCDay()];
  return `${weekday}, ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
}

export function reasons(row: RowResult): { fix: string[]; review: string[] } {
  return {
    fix: row.fix.map((code) => FIX_FRIENDLY[code]),
    review: row.review.filter((code) => !HIDDEN_REVIEW.includes(code)).map((code) => REVIEW_FRIENDLY[code]),
  };
}

export function Journal({
  rows,
  filter,
  onFilter,
  todayText,
  onOpen,
}: {
  rows: JournalRow[];
  filter: JournalFilter;
  onFilter: (filter: JournalFilter) => void;
  todayText: string;
  onOpen: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(60);

  const shown = useMemo(() => {
    const text = query.trim().toLowerCase();
    return rows
      .filter(({ entry, row }) => {
        if (filter === "attention" && row.fix.length === 0 && reasons(row).review.length === 0) return false;
        if (filter === "debt" && !(entry.fund === FUND_DEBT || row.partnerIndex !== null)) return false;
        if (!text) return true;
        return [entry.partner, entry.content, entry.group, entry.invoice, entry.note].some((value) => (value ?? "").toLowerCase().includes(text));
      })
      .reverse();
  }, [rows, filter, query]);

  const visible = shown.slice(0, limit);
  const days: { date: string; items: JournalRow[] }[] = [];
  for (const item of visible) {
    const last = days[days.length - 1];
    if (last && last.date === item.entry.date) last.items.push(item);
    else days.push({ date: item.entry.date, items: [item] });
  }

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Tìm theo tên, nội dung, số hóa đơn"
        aria-label="Tìm trong sổ"
        className={inputClass}
      />
      <div className="flex flex-wrap gap-2">
        <Chip active={filter === "all"} onClick={() => onFilter("all")}>
          Tất cả
        </Chip>
        <Chip active={filter === "attention"} onClick={() => onFilter("attention")} tone="danger">
          Cần xem lại
        </Chip>
        <Chip active={filter === "debt"} onClick={() => onFilter("debt")}>
          Công nợ
        </Chip>
      </div>

      {rows.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-border bg-surface px-4 py-10 text-center">
          <p className="text-base font-bold text-foreground">Sổ còn trống</p>
          <p className="mt-1 text-sm text-muted">Bấm nút Ghi ở góc dưới để ghi khoản đầu tiên.</p>
        </div>
      )}
      {rows.length > 0 && shown.length === 0 && <p className="py-8 text-center text-sm text-muted">Không có dòng nào khớp.</p>}

      {days.map(({ date, items }) => (
        <section key={date}>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">{dayLabel(date, todayText)}</h3>
          <ul className="space-y-2">
            {items.map(({ entry, row }) => {
              const incoming = (entry.in ?? 0) > 0;
              const amount = incoming ? (entry.in ?? 0) : (entry.out ?? 0);
              const why = reasons(row);
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(entry.id)}
                    className="flex w-full items-center gap-3 rounded-2xl border-2 border-border bg-surface p-3 text-left transition-colors hover:border-accent/40"
                  >
                    <span
                      aria-hidden
                      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-lg font-bold ${incoming ? "bg-success-bg text-success" : "bg-danger-bg text-danger"}`}
                    >
                      {incoming ? "＋" : "−"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-foreground">{entry.content || shortGroup(entry.group)}</span>
                      <span className="block truncate text-xs text-muted">
                        {[entry.content ? shortGroup(entry.group) : "", entry.partner, entry.fund === FUND_DEBT ? "Ghi nợ" : entry.fund].filter(Boolean).join(" · ")}
                      </span>
                      {(why.fix.length > 0 || why.review.length > 0) && (
                        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${why.fix.length > 0 ? "bg-danger-bg text-danger" : "bg-warning-bg text-warning"}`}>
                          {why.fix.length > 0 ? "Cần sửa" : "Nên xem lại"}
                        </span>
                      )}
                    </span>
                    <Money value={incoming ? amount : -amount} className={`flex-shrink-0 text-sm font-bold ${incoming ? "text-success" : "text-danger"}`} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {shown.length > limit && (
        <button type="button" onClick={() => setLimit((n) => n + 60)} className="min-h-12 w-full rounded-xl border-2 border-border bg-surface text-sm font-semibold text-accent">
          Xem thêm ({shown.length - limit} dòng)
        </button>
      )}
    </div>
  );
}

/** Look at one row, fix it, or delete it. */
export function EntrySheet({
  core,
  book,
  item,
  onClose,
  onSave,
  onDelete,
}: {
  core: LedgerCore;
  book: Book;
  item: JournalRow;
  onClose: () => void;
  onSave: (entry: BookEntry) => void;
  onDelete: (entry: BookEntry) => void;
}) {
  const { entry, row } = item;
  const [draft, setDraft] = useState<BookEntry>(entry);
  const [confirming, setConfirming] = useState(false);
  const incoming = (entry.in ?? 0) > 0 || (entry.out ?? 0) === 0;
  const amount = incoming ? (draft.in ?? 0) : (draft.out ?? 0);
  const why = reasons(row);
  const groupNames = [...core.income_groups, ...core.expense_groups].map((g) => g.name).filter(Boolean);
  const funds = [...book.funds.filter(Boolean), FUND_DEBT];
  const set = (patch: Partial<BookEntry>) => setDraft((d) => ({ ...d, ...patch }));

  return (
    <Sheet open onClose={onClose} title="Một dòng trong sổ">
      <div className="space-y-4">
        {(why.fix.length > 0 || why.review.length > 0) && (
          <ul className="space-y-1.5">
            {why.fix.map((text) => (
              <li key={text} className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-sm font-medium text-danger">
                {text}
              </li>
            ))}
            {why.review.map((text) => (
              <li key={text} className="rounded-xl border border-warning-border bg-warning-bg px-3 py-2 text-sm text-foreground">
                {text}
              </li>
            ))}
          </ul>
        )}

        <Field label={incoming ? "Số tiền nhận" : "Số tiền chi"}>
          <MoneyInput value={amount} onChange={(value) => set(incoming ? { in: value, out: undefined } : { out: value, in: undefined })} label="Số tiền" />
        </Field>
        <Field label="Ngày">
          <input type="date" value={draft.date} min={`${book.year}-01-01`} max={`${book.year}-12-31`} onChange={(event) => set({ date: event.target.value })} className={inputClass} />
        </Field>
        <Field label="Loại">
          <select value={draft.group} onChange={(event) => set({ group: event.target.value })} className={inputClass}>
            {!groupNames.includes(draft.group) && <option value={draft.group}>{draft.group || "Chưa chọn"}</option>}
            {groupNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Tiền nằm ở đâu" hint="Chọn Ghi nợ nếu là bán chịu hoặc mua chịu (chưa có tiền thật).">
          <select value={draft.fund} onChange={(event) => set({ fund: event.target.value })} className={inputClass}>
            {!funds.includes(draft.fund) && <option value={draft.fund}>{draft.fund || "Chưa chọn"}</option>}
            {funds.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Tên khách hoặc người bán">
          <input value={draft.partner ?? ""} onChange={(event) => set({ partner: event.target.value || undefined })} className={inputClass} autoComplete="off" />
        </Field>
        <Field label="Ghi chú">
          <input value={draft.content ?? ""} onChange={(event) => set({ content: event.target.value || undefined })} className={inputClass} autoComplete="off" />
        </Field>
        <details className="rounded-2xl border-2 border-border bg-surface px-3 py-2">
          <summary className="min-h-10 cursor-pointer py-2 text-sm font-semibold text-accent">Hóa đơn, giấy tờ, thuế GTGT</summary>
          <div className="space-y-4 pb-3 pt-1">
            <Field label="Giấy tờ">
              <div className="flex flex-wrap gap-2">
                {Object.values(DOC).map((doc) => (
                  <Chip key={doc} active={draft.docType === doc} onClick={() => set({ docType: draft.docType === doc ? undefined : doc })}>
                    {doc}
                  </Chip>
                ))}
              </div>
            </Field>
            <Field label="Số hóa đơn">
              <input value={draft.invoice ?? ""} onChange={(event) => set({ invoice: event.target.value || undefined })} className={inputClass} autoComplete="off" />
            </Field>
            <Field label="Tiền thuế GTGT ghi trên hóa đơn">
              <MoneyInput value={draft.vat ?? 0} onChange={(value) => set({ vat: value > 0 ? value : undefined })} label="Tiền thuế GTGT" />
            </Field>
          </div>
        </details>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => onSave(draft)} className="min-h-13 flex-1 rounded-2xl bg-accent py-3 text-base font-bold text-white hover:bg-accent-dark">
            Lưu thay đổi
          </button>
        </div>
        {!confirming ? (
          <button type="button" onClick={() => setConfirming(true)} className="min-h-11 w-full rounded-xl text-sm font-semibold text-danger hover:bg-danger-bg">
            Xóa dòng này
          </button>
        ) : (
          <div className="rounded-2xl border-2 border-danger-border bg-danger-bg p-3">
            <p className="text-sm font-semibold text-foreground">{entry.pair ? "Dòng này đi cùng một dòng chuyển tiền khác. Xóa cả hai?" : "Xóa dòng này? Không lấy lại được."}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => onDelete(entry)} className="min-h-11 flex-1 rounded-xl bg-danger px-3 text-sm font-bold text-white">
                Xóa
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="min-h-11 flex-1 rounded-xl border-2 border-border bg-surface px-3 text-sm font-semibold text-foreground">
                Không xóa
              </button>
            </div>
          </div>
        )}
      </div>
    </Sheet>
  );
}
