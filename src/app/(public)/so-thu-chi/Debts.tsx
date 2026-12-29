"use client";

import type { PartnerRow } from "@/lib/so-thu-chi/engine";
import { Money } from "./ui";

type Props = {
  list: PartnerRow[];
  blank: PartnerRow;
  onCollect: (name: string, amount: number) => void;
  onPay: (name: string, amount: number) => void;
  onRemind: (name: string, amount: number) => void;
};

export function Debts({ list, blank, onCollect, onPay, onRemind }: Props) {
  const owedToMe = list.map((p) => ({ name: p.name, amount: p.sold - p.paid })).filter((p) => p.amount !== 0);
  const iOwe = list.map((p) => ({ name: p.name, amount: p.bought - p.repaid })).filter((p) => p.amount !== 0);
  owedToMe.sort((a, b) => b.amount - a.amount);
  iOwe.sort((a, b) => b.amount - a.amount);
  const totalOwed = owedToMe.reduce((sum, p) => sum + p.amount, 0);
  const totalOwe = iOwe.reduce((sum, p) => sum + p.amount, 0);
  const blankOwed = blank.sold - blank.paid;
  const blankOwe = blank.bought - blank.repaid;

  return (
    <div className="space-y-6">
      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wide text-muted">Khách nợ mình</h3>
          <Money value={totalOwed} className="text-base font-extrabold text-foreground" />
        </div>
        {owedToMe.length === 0 && <p className="rounded-2xl border-2 border-dashed border-border bg-surface px-4 py-6 text-center text-sm text-muted">Chưa có khách nào nợ. Khi bán chịu, chọn &ldquo;Bán chịu&rdquo; ở nút Ghi.</p>}
        <ul className="space-y-2">
          {owedToMe.map((person) => (
            <li key={person.name} className="rounded-2xl border-2 border-border bg-surface p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-sm font-bold text-foreground">{person.name}</span>
                <Money value={person.amount} className={`flex-shrink-0 text-sm font-extrabold ${person.amount < 0 ? "text-success" : "text-foreground"}`} />
              </div>
              {person.amount < 0 && <p className="mt-1 text-xs text-muted">Số âm: khách đã đặt cọc hoặc trả trước, chưa phải nợ.</p>}
              <div className="mt-2 flex gap-2">
                {person.amount > 0 && (
                  <>
                    <button type="button" onClick={() => onCollect(person.name, person.amount)} className="min-h-11 flex-1 rounded-xl bg-accent px-3 text-sm font-bold text-white hover:bg-accent-dark">
                      Khách trả
                    </button>
                    <button type="button" onClick={() => onRemind(person.name, person.amount)} className="min-h-11 flex-1 rounded-xl border-2 border-border bg-surface px-3 text-sm font-semibold text-foreground hover:border-accent/40">
                      Nhắc nợ
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wide text-muted">Mình nợ người bán</h3>
          <Money value={totalOwe} className="text-base font-extrabold text-foreground" />
        </div>
        {iOwe.length === 0 && <p className="rounded-2xl border-2 border-dashed border-border bg-surface px-4 py-6 text-center text-sm text-muted">Chưa nợ ai. Khi nhập hàng chưa trả tiền, chọn &ldquo;Chưa trả (ghi nợ)&rdquo;.</p>}
        <ul className="space-y-2">
          {iOwe.map((person) => (
            <li key={person.name} className="rounded-2xl border-2 border-border bg-surface p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-sm font-bold text-foreground">{person.name}</span>
                <Money value={person.amount} className="flex-shrink-0 text-sm font-extrabold text-foreground" />
              </div>
              {person.amount < 0 && <p className="mt-1 text-xs text-muted">Số âm: bạn đã ứng trước hoặc đặt cọc cho người này.</p>}
              {person.amount > 0 && (
                <button type="button" onClick={() => onPay(person.name, person.amount)} className="mt-2 min-h-11 w-full rounded-xl bg-accent px-3 text-sm font-bold text-white hover:bg-accent-dark">
                  Trả tiền
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {(blankOwed !== 0 || blankOwe !== 0) && (
        <p className="rounded-2xl border-2 border-warning-border bg-warning-bg p-3 text-sm leading-relaxed text-foreground">
          Có khoản công nợ chưa ghi tên người ({blankOwed !== 0 ? <Money value={blankOwed} className="font-semibold" /> : null}
          {blankOwed !== 0 && blankOwe !== 0 ? " và " : ""}
          {blankOwe !== 0 ? <Money value={blankOwe} className="font-semibold" /> : null}). Mở các dòng đó trong Nhật ký, gõ tên người để theo dõi đúng.
        </p>
      )}
      <p className="text-xs leading-relaxed text-muted">Chưa gồm số nợ đầu năm đã gõ ở Cài đặt, vì số đó chỉ là một tổng. Tên gõ lệch (thừa dấu cách, khác chữ) thành hai người khác nhau.</p>
    </div>
  );
}
