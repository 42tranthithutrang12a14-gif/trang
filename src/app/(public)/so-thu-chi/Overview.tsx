"use client";

import { useState } from "react";
import { VAT_CUT_LAST_YEAR, VAT_DIRECT, VAT_DIRECT_CUT } from "@/lib/so-thu-chi/common";
import type { Book } from "@/lib/so-thu-chi/book";
import type { Computed } from "@/lib/so-thu-chi/engine";
import { Money, MoneyInput } from "./ui";

const MONTHS = ["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"];

type Props = {
  book: Book;
  computed: Computed;
  month: number; // 0-11, or -1 for the whole year
  onMonth: (month: number) => void;
  onSave: (book: Book) => void;
  onOpenDebts: () => void;
  onOpenAttention: () => void;
};

const sum = (series: number[]) => series.reduce((a, b) => a + b, 0);

export function Overview({ book, computed, month, onMonth, onSave, onOpenDebts, onOpenAttention }: Props) {
  const s = computed.summary;
  const year = month < 0;
  const flow = (series: number[]) => (year ? sum(series) : series[month]);
  const balance = (series: number[]) => (year ? series[11] : series[month]);
  const revenue = flow(s.revenue) + flow(s.otherIncome);
  const spent = flow(s.purchases) + flow(s.opex);
  const profit = flow(s.profit);
  const direct = book.method === VAT_DIRECT;
  const vat = flow(s.vatPayable);
  const needStock = !year && s.purchases[month] > 0 && book.stock[month] === null;
  const attention = computed.checks.errorRows + computed.checks.reviewRows;
  const [stockInput, setStockInput] = useState(0);
  const [help, setHelp] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Tháng trước"
          disabled={month === 0}
          onClick={() => onMonth(Math.max(0, month - 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-border bg-surface text-lg disabled:opacity-30"
        >
          ‹
        </button>
        <select
          aria-label="Chọn tháng"
          value={month}
          onChange={(event) => onMonth(Number(event.target.value))}
          className="min-h-11 flex-1 rounded-xl border-2 border-border bg-surface px-3 text-center text-base font-bold text-foreground"
        >
          {MONTHS.map((label, i) => (
            <option key={label} value={i}>
              {label} / {book.year}
            </option>
          ))}
          <option value={-1}>Cả năm {book.year}</option>
        </select>
        <button
          type="button"
          aria-label="Tháng sau"
          disabled={month >= 11 || month < 0}
          onClick={() => onMonth(Math.min(11, month + 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-border bg-surface text-lg disabled:opacity-30"
        >
          ›
        </button>
      </div>

      <section className="rounded-3xl bg-accent p-5 text-white">
        <p className="text-sm font-medium text-white/80">Tiền đang có {year ? "cuối năm" : "cuối tháng"}</p>
        <p className="mt-1 text-3xl font-extrabold tracking-tight">
          <Money value={balance(s.totalMoney)} />
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/90">
          {computed.funds.map((name) => (
            <span key={name}>
              {name}: <Money value={balance(s.fundEnd[name])} className="font-semibold" />
            </span>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border-2 border-border bg-surface p-4">
          <p className="text-xs font-semibold text-muted">Bán được</p>
          <p className="mt-1 text-lg font-bold text-success">
            <Money value={revenue} />
          </p>
        </div>
        <div className="rounded-2xl border-2 border-border bg-surface p-4">
          <p className="text-xs font-semibold text-muted">Chi ra</p>
          <p className="mt-1 text-lg font-bold text-danger">
            <Money value={spent} />
          </p>
        </div>
      </div>

      <section className="rounded-2xl border-2 border-border bg-surface p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-muted">Lãi tạm tính</p>
            <p className={`mt-1 text-2xl font-extrabold ${profit < 0 ? "text-danger" : "text-foreground"}`}>
              <Money value={profit} />
            </p>
          </div>
          <button type="button" onClick={() => setHelp((v) => !v)} className="min-h-10 rounded-lg px-3 text-sm font-semibold text-accent hover:bg-accent/5">
            {help ? "Ẩn" : "Cách tính?"}
          </button>
        </div>
        {help && (
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Lãi tạm tính = tiền bán được − giá vốn hàng − chi phí{direct ? " − thuế GTGT trực tiếp phải nộp" : ""}. Giá vốn = hàng tồn đầu kỳ + hàng mua vào − hàng còn lại cuối tháng. Tháng nào chưa gõ
            hàng còn lại thì sổ coi như kho không đổi, nên số lãi có thể lệch nhiều. Đây là số theo dõi nội bộ, chưa phải số để khai thuế.
          </p>
        )}
      </section>

      {needStock && (
        <section className="rounded-2xl border-2 border-warning-border bg-warning-bg p-4">
          <p className="text-sm font-bold text-foreground">Cuối tháng: hàng còn lại trong kho đáng giá bao nhiêu?</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">Đếm hàng còn lại, tính giá nhập, gõ tổng. Có số này, tiền lãi mới sát thực tế.</p>
          <div className="mt-3 space-y-3">
            <MoneyInput value={stockInput} onChange={setStockInput} label="Giá trị hàng còn lại" />
            <button
              type="button"
              onClick={() => {
                const stock = [...book.stock];
                stock[month] = stockInput;
                onSave({ ...book, stock });
                setStockInput(0);
              }}
              className="min-h-12 w-full rounded-xl bg-accent px-4 text-sm font-bold text-white hover:bg-accent-dark"
            >
              Lưu số hàng còn lại
            </button>
            <button
              type="button"
              onClick={() => {
                const stock = [...book.stock];
                stock[month] = month === 0 ? book.openStock : (stock.slice(0, month).reverse().find((v) => v !== null) ?? book.openStock);
                onSave({ ...book, stock });
              }}
              className="w-full text-center text-sm font-medium text-muted hover:text-foreground"
            >
              Để sau, coi như kho không đổi
            </button>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={onOpenDebts}
        className="grid w-full grid-cols-2 gap-3 rounded-2xl border-2 border-border bg-surface p-4 text-left transition-colors hover:border-accent/40"
      >
        <span>
          <span className="block text-xs font-semibold text-muted">Khách còn nợ mình</span>
          <span className="mt-1 block text-lg font-bold text-foreground">
            <Money value={balance(s.receivable)} />
          </span>
        </span>
        <span>
          <span className="block text-xs font-semibold text-muted">Mình còn nợ người bán</span>
          <span className="mt-1 block text-lg font-bold text-foreground">
            <Money value={balance(s.payable)} />
          </span>
        </span>
        <span className="col-span-2 text-xs font-semibold text-accent">Xem từng người →</span>
      </button>

      {attention > 0 && (
        <button
          type="button"
          onClick={onOpenAttention}
          className="w-full rounded-2xl border-2 border-warning-border bg-warning-bg p-4 text-left"
        >
          <span className="block text-sm font-bold text-foreground">
            {computed.checks.errorRows > 0 ? `${computed.checks.errorRows} dòng cần sửa` : ""}
            {computed.checks.errorRows > 0 && computed.checks.reviewRows > 0 ? " · " : ""}
            {computed.checks.reviewRows > 0 ? `${computed.checks.reviewRows} dòng nên xem lại` : ""}
          </span>
          <span className="mt-1 block text-xs text-muted">Bấm để xem từng dòng và lý do.</span>
        </button>
      )}

      <details className="rounded-2xl border-2 border-border bg-surface p-4">
        <summary className="min-h-10 cursor-pointer text-sm font-bold text-foreground">Thuế GTGT tạm tính</summary>
        <div className="space-y-1.5 pt-3 text-sm text-foreground">
          <p>
            Cách tính đang chọn: <strong>{book.method}</strong>
          </p>
          {direct ? (
            <>
              <p>
                Thuế phải nộp: <Money value={flow(s.vatDirect)} className="font-bold" />
              </p>
              {book.year <= VAT_CUT_LAST_YEAR && (
                <p className="text-xs leading-relaxed text-muted">
                  Đã tính giảm {Math.round(VAT_DIRECT_CUT * 100)}% tỷ lệ, áp dụng đến hết {VAT_CUT_LAST_YEAR}. Hàng không thuộc diện giảm: chỉnh ở cột “giảm 20%” trong file Excel. Xem “Lưu ý về thuế” ở phần Cài đặt.
                </p>
              )}
            </>
          ) : (
            <>
              <p>
                Thuế trên hóa đơn bán ra: <Money value={flow(s.vatOut)} className="font-semibold" />
              </p>
              <p>
                Thuế trên hóa đơn mua vào được trừ: <Money value={flow(s.vatIn)} className="font-semibold" />
              </p>
              {flow(s.vatNotDeductible) > 0 && (
                <p className="text-warning">
                  Thuế mua vào chưa được trừ (thiếu hóa đơn hoặc trả tiền mặt từ 5 triệu): <Money value={flow(s.vatNotDeductible)} className="font-semibold" />
                </p>
              )}
              <p className="pt-1">
                {vat >= 0 ? "Phải nộp" : "Còn được trừ"}: <Money value={Math.abs(vat)} className="font-bold" />
              </p>
            </>
          )}
          <p className="pt-2 text-xs leading-relaxed text-muted">Số theo dõi trong sổ, chưa phải số khai thuế. Mở trang Thiết lập của file Excel để xem căn cứ.</p>
        </div>
      </details>
    </div>
  );
}
