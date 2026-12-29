"use client";

import Link from "next/link";
import { useMemo } from "react";
import { toEngine } from "@/lib/so-thu-chi/book";
import type { LedgerCore } from "@/lib/so-thu-chi/common";
import { computeBook } from "@/lib/so-thu-chi/engine";
import { useBook } from "@/lib/so-thu-chi/store";

const money = (value: number) => `${value < 0 ? "−" : ""}${new Intl.NumberFormat("vi-VN").format(Math.abs(Math.round(value)))} đ`;

/** For someone who already keeps a book: this month at a glance, and the two buttons used every day. Shows nothing for a new visitor. */
export function TodayCard({ core }: { core: LedgerCore }) {
  const { book, hasData, ready } = useBook(core);
  const computed = useMemo(() => {
    const engine = toEngine(book);
    return computeBook(core, engine.config, engine.entries);
  }, [core, book]);
  if (!ready || !hasData) return null;
  const now = new Date();
  const month = now.getFullYear() === book.year ? now.getMonth() : 11;
  const s = computed.summary;
  const attention = computed.checks.errorRows + computed.checks.reviewRows;
  return (
    <section aria-label="Sổ của bạn" className="border-b border-border bg-accent/5">
      <div className="mx-auto max-w-4xl px-4 py-6">
        <p className="text-sm font-semibold text-accent">Sổ của bạn · tháng {month + 1}/{book.year}</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-surface p-3">
            <p className="text-xs font-semibold text-muted">Bán được</p>
            <p className="mt-1 text-sm font-extrabold text-success">{money(s.revenue[month] + s.otherIncome[month])}</p>
          </div>
          <div className="rounded-2xl bg-surface p-3">
            <p className="text-xs font-semibold text-muted">Chi ra</p>
            <p className="mt-1 text-sm font-extrabold text-danger">{money(s.purchases[month] + s.opex[month])}</p>
          </div>
          <div className="rounded-2xl bg-surface p-3">
            <p className="text-xs font-semibold text-muted">Tiền đang có</p>
            <p className="mt-1 text-sm font-extrabold text-foreground">{money(s.totalMoney[month])}</p>
          </div>
        </div>
        {attention > 0 && <p className="mt-2 text-xs text-warning">Có {attention} dòng nên xem lại trong sổ.</p>}
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Link href="/so-thu-chi?ghi=ban" className="flex min-h-14 items-center justify-center rounded-2xl bg-success text-base font-extrabold text-white">
            ＋ Bán hàng
          </Link>
          <Link href="/so-thu-chi?ghi=chi" className="flex min-h-14 items-center justify-center rounded-2xl bg-danger text-base font-extrabold text-white">
            − Chi tiền
          </Link>
        </div>
      </div>
    </section>
  );
}
