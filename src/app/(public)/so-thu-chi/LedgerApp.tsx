"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { LedgerCore } from "@/lib/so-thu-chi/common";
import { toEngine, today, type BookEntry } from "@/lib/so-thu-chi/book";
import { computeBook } from "@/lib/so-thu-chi/engine";
import type { EventForm } from "@/lib/so-thu-chi/events";
import { backupOverdue, backupStore, bookStore, useBook } from "@/lib/so-thu-chi/store";
import { AddSheet, type Preset } from "./AddSheet";
import { DayClose } from "./DayClose";
import { Debts } from "./Debts";
import { EntrySheet, Journal, type JournalFilter, type JournalRow } from "./Journal";
import { Overview } from "./Overview";
import { Settings } from "./Settings";
import { Toast, money } from "./ui";

export type Meta = { title: string; draftNotice: string; methodHelp: string; legalNotes: string[]; fileName: string };

type Tab = "tong-quan" | "nhat-ky" | "cong-no" | "cai-dat";
const TABS: { id: Tab; label: string }[] = [
  { id: "tong-quan", label: "Tổng quan" },
  { id: "nhat-ky", label: "Nhật ký" },
  { id: "cong-no", label: "Công nợ" },
  { id: "cai-dat", label: "Cài đặt" },
];

function defaultMonth(year: number): number {
  const now = new Date();
  if (now.getFullYear() === year) return now.getMonth();
  return now.getFullYear() > year ? 11 : 0;
}

async function share(text: string, notify: (message: string) => void) {
  try {
    if (navigator.share) {
      await navigator.share({ text });
      return;
    }
    await navigator.clipboard.writeText(text);
    notify("Đã chép tin nhắn. Dán vào Zalo hoặc tin nhắn để gửi.");
  } catch {
    // The user closed the share sheet: nothing to do.
  }
}

export function LedgerApp({ core, meta }: { core: LedgerCore; meta: Meta }) {
  const { book, hasData, ready, save } = useBook(core);
  const lastBackup = Number(backupStore.useValue() || 0);
  const [tab, setTab] = useState<Tab>("tong-quan");
  const [monthPick, setMonthPick] = useState<number | null>(null);
  const [filter, setFilter] = useState<JournalFilter>("all");
  const [adding, setAdding] = useState<{ key: number; preset?: Preset } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; undo?: string[] } | null>(null);

  const engine = useMemo(() => toEngine(book), [book]);
  const computed = useMemo(() => computeBook(core, engine.config, engine.entries), [core, engine]);
  const rows: JournalRow[] = useMemo(() => engine.ordered.map((entry, i) => ({ entry, row: computed.rows[i] })), [engine.ordered, computed.rows]);

  const customers = useMemo(
    () => computed.partners.list.map((p) => ({ name: p.name, balance: p.sold - p.paid })).filter((p) => p.balance > 0).sort((a, b) => b.balance - a.balance),
    [computed.partners],
  );
  const suppliers = useMemo(
    () => computed.partners.list.map((p) => ({ name: p.name, balance: p.bought - p.repaid })).filter((p) => p.balance > 0).sort((a, b) => b.balance - a.balance),
    [computed.partners],
  );
  const names = useMemo(() => [...new Set(book.entries.map((e) => e.partner).filter((n): n is string => Boolean(n)))].sort(), [book.entries]);

  const notify = useCallback((message: string) => setToast({ message }), []);

  // The home page opens the book straight at "Bán hàng" or "Chi tiền" with ?ghi=ban or ?ghi=chi.
  useEffect(() => {
    if (!ready) return;
    const want = new URLSearchParams(window.location.search).get("ghi");
    if (want !== "ban" && want !== "chi") return;
    window.history.replaceState(null, "", window.location.pathname);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- opens a panel once, in answer to the address the page was opened with
    setAdding({ key: Date.now(), preset: want === "ban" ? { event: "ban-thu-ngay" } : { only: "out" } });
  }, [ready]);
  const month = monthPick ?? defaultMonth(book.year);
  const todayText = today();

  const openAdd = (preset?: Preset) => setAdding({ key: Date.now(), preset });

  const onSaveEntries = (entries: BookEntry[], form: EventForm) => {
    const revenueGroup = form.event.startsWith("ban") && form.group ? form.group : book.revenueGroup;
    save({ ...book, entries: [...book.entries, ...entries], revenueGroup });
    setAdding(null);
    const first = entries[0];
    const amount = (first.in ?? first.out ?? 0) as number;
    setToast({ message: `Đã ghi ${first.in ? "thu" : "chi"} ${money(amount)} đ${entries.length > 1 ? " (2 dòng)" : ""}`, undo: entries.map((e) => e.id) });
  };

  const undo = (ids: string[]) => {
    save({ ...book, entries: book.entries.filter((e) => !ids.includes(e.id)) });
    setToast({ message: "Đã hủy dòng vừa ghi." });
  };

  const onSaveEdit = (updated: BookEntry) => {
    const original = book.entries.find((e) => e.id === updated.id);
    const entries = book.entries.map((e) => {
      if (e.id === updated.id) return updated;
      // The other leg of a move between funds follows the amount and the date.
      if (original?.pair && e.pair === original.pair) {
        const amount = (updated.in ?? updated.out ?? 0) as number;
        return { ...e, date: updated.date, in: e.in !== undefined ? amount : undefined, out: e.out !== undefined ? amount : undefined };
      }
      return e;
    });
    save({ ...book, entries });
    setOpenId(null);
    notify("Đã lưu thay đổi.");
  };

  const onDelete = (entry: BookEntry) => {
    save({ ...book, entries: book.entries.filter((e) => e.id !== entry.id && !(entry.pair && e.pair === entry.pair)) });
    setOpenId(null);
    notify("Đã xóa.");
  };

  const reset = () => {
    bookStore.write("");
    setTab("tong-quan");
    notify("Đã xóa sổ trên máy này.");
  };

  const needBackup = backupOverdue(lastBackup, book.entries.length);
  const openItem = openId ? rows.find((r) => r.entry.id === openId) : undefined;

  const remind = (name: string, amount: number) =>
    void share(`Chào ${name}, mình xin nhắc khoản còn lại ${money(amount)} đồng. Khi tiện bạn gửi giúp mình nhé. Cảm ơn bạn.`, notify);

  if (!ready) {
    return <div className="mx-auto max-w-xl px-4 py-10" aria-busy="true"><div className="h-40 animate-pulse rounded-3xl bg-border/60" /></div>;
  }

  const empty = !hasData;

  return (
    <div className="mx-auto max-w-xl px-4 pb-40 pt-5">
      <header className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Sổ thu chi</h1>
          {book.company && <p className="text-sm text-muted">{book.company} · năm {book.year}</p>}
        </div>
        {meta.draftNotice && <span className="rounded-full bg-warning/10 px-2.5 py-1 text-xs font-semibold text-warning">{meta.draftNotice}</span>}
      </header>

      <nav aria-label="Các phần của sổ" className="mb-5 grid grid-cols-4 gap-1 rounded-2xl bg-border/60 p-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            aria-current={tab === item.id ? "page" : undefined}
            className={`min-h-11 rounded-xl px-1 text-sm font-bold transition-colors ${tab === item.id ? "bg-surface text-accent shadow-sm" : "text-muted hover:text-foreground"}`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {needBackup && tab !== "cai-dat" && (
        <button type="button" onClick={() => setTab("cai-dat")} className="mb-4 w-full rounded-2xl border-2 border-warning-border bg-warning-bg p-3 text-left text-sm text-foreground">
          <strong>Nhớ sao lưu.</strong> Sổ chỉ nằm trên máy này. Bấm đây để tải bản sao lưu.
        </button>
      )}

      {tab === "tong-quan" && (
        <>
          {empty && (
            <section className="mb-5 rounded-3xl border-2 border-accent/30 bg-accent/5 p-5">
              <h2 className="text-lg font-extrabold text-foreground">Ghi khoản đầu tiên, mất 10 giây</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">Bạn chỉ cần gõ số tiền và chọn tiền nằm ở đâu. Sổ tự tính tiền còn lại, công nợ, lãi tạm tính.</p>
            </section>
          )}
          <div className="mb-5 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => openAdd({ event: "ban-thu-ngay" })} className="min-h-16 rounded-2xl bg-success py-3 text-base font-extrabold text-white shadow-sm hover:opacity-90">
              ＋ Bán hàng
            </button>
            <button type="button" onClick={() => openAdd({ only: "out" })} className="min-h-16 rounded-2xl bg-danger py-3 text-base font-extrabold text-white shadow-sm hover:opacity-90">
              − Chi tiền
            </button>
          </div>
          {!empty && (
            <Overview
              book={book}
              computed={computed}
              month={month}
              onMonth={setMonthPick}
              onSave={save}
              onOpenDebts={() => setTab("cong-no")}
              onOpenAttention={() => {
                setFilter("attention");
                setTab("nhat-ky");
              }}
            />
          )}
          {!empty && (
            <div className="mt-4">
              <DayClose book={book} computed={computed} todayText={todayText} onShare={(text) => void share(text, notify)} />
            </div>
          )}
          {empty && (
            <button type="button" onClick={() => setTab("cai-dat")} className="w-full rounded-2xl border-2 border-border bg-surface p-4 text-left hover:border-accent/40">
              <span className="block text-sm font-bold text-foreground">Đã có sổ cũ?</span>
              <span className="mt-0.5 block text-xs text-muted">Đã bán hàng từ trước: vào Cài đặt gõ số tiền đang có ở từng quỹ, hàng tồn và công nợ, hoặc khôi phục từ bản sao lưu.</span>
            </button>
          )}
        </>
      )}

      {tab === "nhat-ky" && <Journal rows={rows} filter={filter} onFilter={setFilter} todayText={todayText} onOpen={setOpenId} />}

      {tab === "cong-no" && (
        <Debts
          list={computed.partners.list}
          blank={computed.partners.blank}
          onCollect={(name, amount) => openAdd({ event: "khach-tra", partner: name, amount })}
          onPay={(name, amount) => openAdd({ event: "tra-nguoi-ban", partner: name, amount })}
          onRemind={remind}
        />
      )}

      {tab === "cai-dat" && <Settings core={core} meta={meta} book={book} onSave={save} onReset={reset} notify={notify} />}

      <button
        type="button"
        onClick={() => openAdd()}
        aria-label="Ghi một khoản"
        className="fixed bottom-24 right-4 z-30 flex min-h-14 items-center gap-2 rounded-full bg-accent px-6 text-base font-extrabold text-white shadow-xl hover:bg-accent-dark md:bottom-8"
      >
        <span className="text-2xl leading-none">＋</span> Ghi
      </button>

      {adding && (
        <AddSheet
          key={adding.key}
          core={core}
          book={book}
          open
          preset={adding.preset}
          customers={customers}
          suppliers={suppliers}
          names={names}
          onClose={() => setAdding(null)}
          onSave={onSaveEntries}
        />
      )}

      {openItem && <EntrySheet key={openItem.entry.id} core={core} book={book} item={openItem} onClose={() => setOpenId(null)} onSave={onSaveEdit} onDelete={onDelete} />}

      {toast && (
        <Toast
          message={toast.message}
          actionLabel={toast.undo ? "Hủy" : undefined}
          onAction={toast.undo ? () => undo(toast.undo!) : undefined}
          onDone={() => setToast(null)}
        />
      )}

      <p className="mt-10 text-xs leading-relaxed text-muted">
        Sổ chạy ngay trong trình duyệt, dữ liệu chỉ nằm trên máy này. Các con số thuế là số tạm tính để theo dõi, chưa phải số khai thuế.
      </p>
    </div>
  );
}

