"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Trang chủ", icon: "🏠", match: (path: string) => path === "/" },
  { href: "/so-thu-chi", label: "Sổ thu chi", icon: "📒", match: (path: string) => path.startsWith("/so-thu-chi") },
  { href: "/lo-trinh", label: "Việc cần làm", icon: "✅", match: (path: string) => path.startsWith("/lo-trinh") || path.startsWith("/tu-0-den-1") },
  { href: "/them", label: "Thêm", icon: "☰", match: (path: string) => path.startsWith("/them") },
];

/** The main places, always in reach of the thumb on a phone. */
export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Menu chính" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-4">
        {TABS.map((tab) => {
          const active = tab.match(path);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors ${active ? "text-accent" : "text-muted"}`}
              >
                <span className="text-xl leading-none" aria-hidden>
                  {tab.icon}
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
