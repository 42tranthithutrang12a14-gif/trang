import Link from "next/link";
import { LogoIcon } from "@/components/logo-icon";

const NAV_LINKS = [
  { href: "/so-thu-chi", label: "Sổ thu chi" },
  { href: "/lo-trinh", label: "Việc cần làm" },
  { href: "/tu-0-den-1", label: "Từ 0 - đến 1" },
  { href: "/cong-cu", label: "Công cụ" },
  { href: "/thu-vien", label: "Thư viện" },
  { href: "/tai-khoan", label: "Tài khoản" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <LogoIcon size={36} />
          <span className="text-lg font-bold leading-tight text-accent">
            Sổ tay DN
            <span className="ml-1 text-sm font-medium text-muted">Siêu nhỏ</span>
          </span>
        </Link>

        <nav aria-label="Menu" className="hidden items-center gap-6 text-sm font-medium text-muted md:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-foreground">
              {l.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/so-thu-chi"
          className="min-h-11 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-dark"
        >
          Ghi sổ
        </Link>
      </div>
    </header>
  );
}
