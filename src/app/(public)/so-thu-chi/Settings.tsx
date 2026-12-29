"use client";

import { useRef, useState } from "react";
import { KIND, VAT_DEDUCTION, VAT_DIRECT, type LedgerCore } from "@/lib/so-thu-chi/common";
import { parseBook, today, type Book } from "@/lib/so-thu-chi/book";
import { backupStore } from "@/lib/so-thu-chi/store";
import { Chip, Field, MoneyInput, inputClass } from "./ui";

type Meta = { methodHelp: string; legalNotes: string[]; fileName: string };

/** A text box that keeps its own text and saves when the user leaves it, so a long book is not rewritten on every key. */
function CommitInput({ value, onCommit, placeholder, label }: { value: string; onCommit: (next: string) => void; placeholder?: string; label: string }) {
  const [text, setText] = useState(value);
  return (
    <input
      aria-label={label}
      value={text}
      placeholder={placeholder}
      autoComplete="off"
      onChange={(event) => setText(event.target.value)}
      onBlur={() => text !== value && onCommit(text.trim())}
      onKeyDown={(event) => event.key === "Enter" && (event.target as HTMLInputElement).blur()}
      className={inputClass}
    />
  );
}

function download(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function renameFund(book: Book, index: number, next: string): Book {
  const old = book.funds[index];
  const funds = [...book.funds];
  funds[index] = next;
  const openFunds = { ...book.openFunds };
  if (old && old in openFunds) {
    openFunds[next || old] = openFunds[old];
    if (next && next !== old) delete openFunds[old];
  }
  const entries = old && next ? book.entries.map((entry) => (entry.fund === old ? { ...entry, fund: next } : entry)) : book.entries;
  return { ...book, funds, openFunds, entries };
}

export function Settings({
  core,
  meta,
  book,
  onSave,
  onReset,
  notify,
}: {
  core: LedgerCore;
  meta: Meta;
  book: Book;
  onSave: (book: Book) => void;
  onReset: () => void;
  notify: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const revenueGroups = core.income_groups.filter((g) => g.name && g.kind === KIND.revenue);
  const hasEntries = book.entries.length > 0;

  const backup = () => {
    download(`so-thu-chi-sao-luu-${today()}.json`, new Blob([JSON.stringify(book)], { type: "application/json" }));
    backupStore.write(String(Date.now()));
    notify("Đã tải bản sao lưu. Cất file này ở chỗ an toàn.");
  };

  const exportExcel = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/so-thu-chi/xlsx", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(book) });
      if (!response.ok) throw new Error(await response.text());
      download(meta.fileName, await response.blob());
      notify("Đã tạo file Excel đầy đủ, có sẵn các dòng bạn đã ghi.");
    } catch (problem) {
      setError(`Không tạo được file Excel: ${problem instanceof Error ? problem.message : "lỗi không rõ"}. Thử lại sau, dữ liệu của bạn vẫn còn trên máy.`);
    } finally {
      setBusy(false);
    }
  };

  const restore = async (file: File | undefined) => {
    if (!file) return;
    const parsed = parseBook(await file.text(), core);
    if (!parsed) {
      setError("File này không phải bản sao lưu của sổ thu chi.");
      return;
    }
    if (hasEntries && !window.confirm(`Thay sổ hiện tại (${book.entries.length} dòng) bằng bản sao lưu (${parsed.entries.length} dòng)?`)) return;
    onSave(parsed);
    setError(null);
    notify(`Đã khôi phục ${parsed.entries.length} dòng.`);
  };

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h3 className="text-base font-bold text-foreground">Công ty và năm ghi sổ</h3>
        <Field label="Tên công ty (không bắt buộc)">
          <CommitInput label="Tên công ty" value={book.company} onCommit={(company) => onSave({ ...book, company })} />
        </Field>
        <Field label="Năm ghi sổ" hint={hasEntries ? "Sổ đã có dòng nên không đổi năm được. Mỗi năm dùng một sổ riêng: tải bản sao lưu năm cũ, xóa sổ, rồi đặt năm mới." : undefined}>
          <select
            value={book.year}
            disabled={hasEntries}
            onChange={(event) => onSave({ ...book, year: Number(event.target.value) })}
            className={`${inputClass} disabled:opacity-60`}
          >
            {[book.year - 1, book.year, book.year + 1].map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </Field>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-foreground">Cách tính thuế GTGT</h3>
        <div className="grid gap-2">
          {[
            [VAT_DEDUCTION, "Khấu trừ", "Có hóa đơn đầu vào, đầu ra. Thuế phải nộp = thuế bán ra − thuế mua vào được trừ."],
            [VAT_DIRECT, "Trực tiếp", "Thuế = doanh thu × tỷ lệ theo ngành. Không cần ghi tiền thuế trên hóa đơn."],
          ].map(([value, name, text]) => (
            <button
              key={value}
              type="button"
              onClick={() => onSave({ ...book, method: value as Book["method"] })}
              aria-pressed={book.method === value}
              className={`rounded-2xl border-2 p-3 text-left transition-colors ${book.method === value ? "border-accent bg-accent/5" : "border-border bg-surface hover:border-accent/40"}`}
            >
              <span className="block text-sm font-bold text-foreground">{name}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted">{text}</span>
            </button>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-muted">{meta.methodHelp}</p>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-foreground">Bạn bán loại nào là chính?</h3>
        <p className="text-xs leading-relaxed text-muted">Chọn một lần, lần sau app tự chọn khi ghi bán hàng. Nhóm này quyết định tỷ lệ thuế tính theo doanh thu.</p>
        <div className="flex flex-wrap gap-2">
          {revenueGroups.map((group) => (
            <Chip key={group.name} active={book.revenueGroup === group.name} onClick={() => onSave({ ...book, revenueGroup: group.name })}>
              {group.name}
            </Chip>
          ))}
        </div>
        {book.revenueGroup && <p className="text-xs leading-relaxed text-muted">{revenueGroups.find((g) => g.name === book.revenueGroup)?.example}</p>}
      </section>

      <section className="space-y-4">
        <h3 className="text-base font-bold text-foreground">Nơi giữ tiền và số tiền đầu năm</h3>
        <p className="text-xs leading-relaxed text-muted">Quỹ đầu tiên là tiền mặt. Bỏ trống tên là không dùng. Công ty mới lập thì để 0.</p>
        {book.funds.map((name, index) => (
          <div key={index} className="grid grid-cols-[1fr_1fr] gap-2">
            <CommitInput label={`Tên quỹ ${index + 1}`} value={name} placeholder="Chưa dùng" onCommit={(next) => onSave(renameFund(book, index, next))} />
            {name ? (
              <MoneyInput label={`Số dư đầu năm của ${name}`} value={book.openFunds[name] ?? 0} onChange={(amount) => onSave({ ...book, openFunds: { ...book.openFunds, [name]: amount } })} />
            ) : (
              <div />
            )}
          </div>
        ))}
        <Field label="Hàng tồn kho đầu năm (giá trị)">
          <MoneyInput label="Hàng tồn kho đầu năm" value={book.openStock} onChange={(openStock) => onSave({ ...book, openStock })} />
        </Field>
        <Field label="Khách còn nợ công ty đầu năm">
          <MoneyInput label="Khách còn nợ đầu năm" value={book.openReceivable} onChange={(openReceivable) => onSave({ ...book, openReceivable })} />
        </Field>
        <Field label="Công ty còn nợ nhà cung cấp đầu năm">
          <MoneyInput label="Công ty còn nợ đầu năm" value={book.openPayable} onChange={(openPayable) => onSave({ ...book, openPayable })} />
        </Field>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-foreground">Dữ liệu của bạn</h3>
        <p className="text-sm leading-relaxed text-muted">Sổ nằm trên máy này, trong trình duyệt. Không ai khác xem được, và cũng không ai giữ giúp bạn. Xóa dữ liệu trình duyệt hoặc đổi máy là mất, nên hãy tải bản sao lưu đều đặn.</p>
        <button type="button" onClick={backup} className="min-h-12 w-full rounded-2xl bg-accent px-4 text-base font-bold text-white hover:bg-accent-dark">
          Tải bản sao lưu
        </button>
        <button type="button" onClick={() => fileInput.current?.click()} className="min-h-12 w-full rounded-2xl border-2 border-border bg-surface px-4 text-base font-semibold text-foreground hover:border-accent/40">
          Khôi phục từ bản sao lưu
        </button>
        <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={(event) => void restore(event.target.files?.[0])} />
        <button
          type="button"
          onClick={() => void exportExcel()}
          disabled={busy}
          className="min-h-12 w-full rounded-2xl border-2 border-accent bg-surface px-4 text-base font-bold text-accent hover:bg-accent/5 disabled:opacity-60"
        >
          {busy ? "Đang tạo file..." : "Tải file Excel đầy đủ (đưa cho kế toán, cơ quan thuế)"}
        </button>
        <p className="text-xs leading-relaxed text-muted">File Excel có sẵn các dòng bạn đã ghi, kèm trang kiểm tra, công nợ, tổng hợp theo tháng. Để tạo file, sổ được gửi tạm lên máy chủ rồi xóa ngay, không lưu lại.</p>
        {error && (
          <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-sm font-medium text-danger">
            {error}
          </p>
        )}
        {!confirmReset ? (
          <button type="button" onClick={() => setConfirmReset(true)} className="min-h-11 w-full rounded-xl text-sm font-semibold text-danger hover:bg-danger-bg">
            Xóa toàn bộ sổ trên máy này
          </button>
        ) : (
          <div className="rounded-2xl border-2 border-danger-border bg-danger-bg p-3">
            <p className="text-sm font-semibold text-foreground">Xóa hết {book.entries.length} dòng và mọi cài đặt? Không lấy lại được, trừ khi bạn có bản sao lưu.</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={onReset} className="min-h-11 flex-1 rounded-xl bg-danger px-3 text-sm font-bold text-white">
                Xóa hết
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="min-h-11 flex-1 rounded-xl border-2 border-border bg-surface px-3 text-sm font-semibold text-foreground">
                Không xóa
              </button>
            </div>
          </div>
        )}
      </section>

      <details className="rounded-2xl border-2 border-border bg-surface p-4">
        <summary className="min-h-10 cursor-pointer text-sm font-bold text-foreground">Lưu ý về thuế, bảo hiểm, lương (nguồn ghi trong ngoặc, còn là bản nháp)</summary>
        <ul className="mt-3 space-y-2">
          {meta.legalNotes.map((note) => (
            <li key={note} className="flex gap-2 text-sm leading-relaxed text-muted">
              <span>•</span>
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
