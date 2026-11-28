"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";
import { normalizeForSearch } from "@/lib/slug";
import { saveCost } from "./actions";

export type CostRow = {
  id: number;
  name: string;
  category: string;
  price: number | null;
  costPrice: number | null;
  note: string;
};

const inputClass =
  "w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-sm outline-none focus:border-accent";

export function CostTable({ rows }: { rows: CostRow[] }) {
  const [query, setQuery] = useState("");
  const [onlyMissing, setOnlyMissing] = useState(false);

  const q = normalizeForSearch(query);
  const filtered = rows.filter(
    (r) =>
      (!onlyMissing || r.costPrice === null) &&
      (!q || normalizeForSearch(`${r.name} ${r.category}`).includes(q))
  );

  return (
    <div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm theo tên, mã hoặc danh mục..."
          className={`${inputClass} min-w-[240px] flex-1`}
        />
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={onlyMissing}
            onChange={(e) => setOnlyMissing(e.target.checked)}
          />
          Chỉ hiện sản phẩm chưa có giá nhập
        </label>
      </div>

      <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-surface">
        {filtered.map((row) => {
          const margin =
            row.price !== null && row.costPrice !== null ? row.price - row.costPrice : null;
          return (
            <li key={row.id} className="px-4 py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium text-foreground">{row.name}</p>
                <p className="text-sm text-muted">
                  {row.category} · Giá bán: {formatPrice(row.price)}
                  {margin !== null && (
                    <span className={margin < 0 ? "text-red-600" : "text-foreground"}>
                      {" "}
                      · Chênh lệch: {margin.toLocaleString("vi-VN")} đ
                    </span>
                  )}
                </p>
              </div>
              <form
                // key đổi khi dữ liệu đổi để ô nhập hiện đúng giá trị vừa lưu
                key={`${row.costPrice}|${row.note}`}
                action={saveCost.bind(null, row.id)}
                className="mt-2 flex flex-wrap gap-2"
              >
                <input
                  name="costPrice"
                  inputMode="numeric"
                  aria-label={`Giá nhập ${row.name}`}
                  defaultValue={row.costPrice?.toLocaleString("vi-VN") ?? ""}
                  placeholder="Giá nhập"
                  className={`${inputClass} max-w-[160px]`}
                />
                <input
                  name="note"
                  aria-label={`Ghi chú ${row.name}`}
                  defaultValue={row.note}
                  placeholder="Ghi chú (khuyến mãi, phụ kiện...)"
                  className={`${inputClass} min-w-[200px] flex-1`}
                />
                <button
                  type="submit"
                  className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-white hover:bg-accent-dark"
                >
                  Lưu
                </button>
              </form>
            </li>
          );
        })}
        {filtered.length === 0 && (
          <li className="px-4 py-10 text-center text-sm text-muted">Không có sản phẩm nào.</li>
        )}
      </ul>
    </div>
  );
}
