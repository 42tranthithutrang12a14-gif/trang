"use client";

import { useState } from "react";
import { FUND_DEBT, TRANSFER_IN_GROUP, TRANSFER_OUT_GROUP } from "@/lib/so-thu-chi/common";
import type { Book } from "@/lib/so-thu-chi/book";
import type { Computed } from "@/lib/so-thu-chi/engine";
import { Money, MoneyInput, money } from "./ui";

/** End of the day: what came in and went out today, and a way to count the real money against the book. */
export function DayClose({ book, computed, todayText, onShare }: { book: Book; computed: Computed; todayText: string; onShare: (text: string) => void }) {
  const [counted, setCounted] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);
  const todays = book.entries.filter((entry) => entry.date === todayText && entry.fund !== FUND_DEBT && entry.group !== TRANSFER_IN_GROUP && entry.group !== TRANSFER_OUT_GROUP);
  const moneyIn = todays.reduce((sum, e) => sum + (e.in ?? 0), 0);
  const moneyOut = todays.reduce((sum, e) => sum + (e.out ?? 0), 0);
  const inYear = Number(todayText.slice(0, 4)) === book.year;
  const bookBalance = (name: string) => computed.summary.fundEnd[name]?.[11] ?? 0;
  const date = `${todayText.slice(8, 10)}/${todayText.slice(5, 7)}`;
  const total = computed.summary.totalMoney[11];

  return (
    <section className="rounded-2xl border-2 border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-foreground">Chốt ngày hôm nay ({date})</p>
          <p className="mt-1 text-sm text-muted">
            Tiền vào <Money value={moneyIn} className="font-semibold text-success" /> · Tiền ra <Money value={moneyOut} className="font-semibold text-danger" />
          </p>
        </div>
        <button type="button" onClick={() => setOpen((v) => !v)} className="min-h-10 rounded-lg px-3 text-sm font-semibold text-accent hover:bg-accent/5">
          {open ? "Đóng" : "Đếm tiền"}
        </button>
      </div>

      {open && (
        <div className="mt-3 space-y-3">
          <p className="text-xs leading-relaxed text-muted">Đếm tiền thật trong két, xem số dư ngân hàng, ví. Gõ vào đây để so với sổ. Lệch nghĩa là có khoản chưa ghi hoặc ghi nhầm quỹ.</p>
          {computed.funds.map((name) => {
            const real = counted[name];
            const diff = real === undefined || real === 0 ? null : real - bookBalance(name);
            return (
              <div key={name}>
                <div className="mb-1 flex items-baseline justify-between text-sm">
                  <span className="font-semibold text-foreground">{name}</span>
                  <span className="text-xs text-muted">
                    Sổ ghi <Money value={bookBalance(name)} className="font-semibold text-foreground" />
                  </span>
                </div>
                <MoneyInput label={`Số ${name} bạn đếm được`} value={real ?? 0} onChange={(amount) => setCounted((c) => ({ ...c, [name]: amount }))} />
                {diff !== null && (
                  <p className={`mt-1 text-sm font-semibold ${diff === 0 ? "text-success" : "text-danger"}`}>
                    {diff === 0 ? "Khớp sổ." : `Lệch ${diff > 0 ? "thừa" : "thiếu"} ${money(Math.abs(diff))} đ. Nhớ lại hôm nay có khoản nào chưa ghi không?`}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {inYear && (
        <button
          type="button"
          onClick={() => onShare(`Tổng kết ngày ${date}: tiền vào ${money(moneyIn)} đ, tiền ra ${money(moneyOut)} đ. Tiền đang có ${money(total)} đ.`)}
          className="mt-3 min-h-11 w-full rounded-xl border-2 border-border bg-surface px-3 text-sm font-semibold text-foreground hover:border-accent/40"
        >
          Gửi tổng kết qua Zalo hoặc tin nhắn
        </button>
      )}
    </section>
  );
}
