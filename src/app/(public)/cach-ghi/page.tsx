import type { Metadata } from "next";
import Link from "next/link";
import ledgerJson from "@/content/so-ke-toan.json";
import { isVisible } from "@/lib/bat-dau";
import { CONTENT_PREVIEW } from "@/lib/content/preview";
import type { LedgerSpec } from "@/lib/so-ke-toan";

export const metadata: Metadata = {
  title: "Cách ghi sổ theo nghề",
  description: "Bán lẻ, quán ăn, dịch vụ, sản xuất, vật liệu xây dựng, bán online: việc nào ghi vào nhóm nào, thu hay chi, quỹ nào.",
};

const SPEC = ledgerJson as LedgerSpec;

export default function CachGhiPage() {
  const visible = isVisible(SPEC.status, CONTENT_PREVIEW);
  const draft = SPEC.status !== "published" ? SPEC.sample_notice : "";
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-extrabold text-foreground">Cách ghi sổ theo nghề</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Gặp việc nào thì tìm đúng dòng ở dưới: ghi vào nhóm nào, tiền thu hay tiền chi, quỹ nào. Trong sổ thu chi, nút &ldquo;Ghi&rdquo; đã làm sẵn các lựa chọn này.
      </p>
      {draft && <p className="mt-3 inline-block rounded-full bg-warning/10 px-2.5 py-1 text-xs font-semibold text-warning">{draft}</p>}

      {!visible && <p className="mt-10 text-center text-base font-semibold text-foreground">Nội dung đang được kiểm duyệt</p>}

      {visible && (
        <>
          <nav aria-label="Chọn nghề" className="mt-5 flex flex-wrap gap-2">
            {SPEC.situations.map((family) => (
              <a key={family.id} href={`#${family.id}`} className="min-h-11 rounded-full border-2 border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground hover:border-accent/50">
                {family.title.split(":")[0]}
              </a>
            ))}
          </nav>

          <div className="mt-8 space-y-10">
            {SPEC.situations.map((family) => (
              <section key={family.id} id={family.id} className="scroll-mt-20">
                <h2 className="text-lg font-extrabold text-foreground">{family.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">{family.intro}</p>
                <ul className="mt-4 space-y-3">
                  {family.items.map((item) => (
                    <li key={item.when} className="rounded-2xl border-2 border-border bg-surface p-4">
                      <p className="text-sm font-bold text-foreground">{item.when}</p>
                      <p className="mt-1 text-sm text-muted">
                        {item.side === "–" ? (
                          <span className="font-semibold text-foreground">{item.group}</span>
                        ) : (
                          <>
                            Nhóm <span className="font-semibold text-foreground">{item.group}</span> · cột{" "}
                            <span className={`font-semibold ${item.side === "Thu" ? "text-success" : "text-danger"}`}>{item.side}</span> · quỹ <span className="font-semibold text-foreground">{item.fund}</span>
                          </>
                        )}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-foreground">{item.note}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}

      <div className="mt-10 grid gap-3">
        <Link href="/so-thu-chi" className="flex min-h-14 items-center justify-center rounded-2xl bg-accent text-base font-extrabold text-white hover:bg-accent-dark">
          Mở sổ thu chi
        </Link>
      </div>
    </div>
  );
}
