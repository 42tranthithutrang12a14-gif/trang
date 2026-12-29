import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Thêm",
  description: "Tất cả các phần của Sổ tay DN Siêu nhỏ.",
};

const GROUPS: { title: string; items: { href: string; icon: string; title: string; desc: string }[] }[] = [
  {
    title: "Hằng ngày",
    items: [
      { href: "/so-thu-chi", icon: "📒", title: "Sổ thu chi", desc: "Ghi tiền bán hàng, tiền chi, công nợ." },
      { href: "/cach-ghi", icon: "🧮", title: "Cách ghi theo nghề", desc: "Bán lẻ, quán ăn, dịch vụ, vật liệu xây dựng, bán online." },
    ],
  },
  {
    title: "Làm giấy tờ",
    items: [
      { href: "/lo-trinh", icon: "✅", title: "Việc cần làm", desc: "Chỉ ra việc tiếp theo, từng bước." },
      { href: "/tu-0-den-1", icon: "🗂️", title: "Từ 0 - đến 1", desc: "Danh sách đầy đủ, kèm ưu đãi và lợi thế nên biết." },
      { href: "/cong-cu#thao-tac", icon: "🖱️", title: "Từng cú nhấp chuột", desc: "Thao tác trên các cổng của nhà nước." },
      { href: "/bat-dau", icon: "🗓️", title: "Năm đầu cần làm gì", desc: "Khung các việc theo thời gian." },
    ],
  },
  {
    title: "Tra cứu và công cụ",
    items: [
      { href: "/kham", icon: "🩺", title: "Khám 5 phút", desc: "Biết công ty còn thiếu gì." },
      { href: "/cong-cu", icon: "📥", title: "Tải file Excel", desc: "Sổ thu chi đầy đủ để dùng trên máy tính." },
      { href: "/thu-vien", icon: "📚", title: "Thư viện hướng dẫn", desc: "Các bài hướng dẫn theo chủ đề." },
      { href: "/khung-phap-ly", icon: "⚖️", title: "Khung pháp lý", desc: "Văn bản nào quy định việc gì." },
    ],
  },
  {
    title: "Khác",
    items: [
      { href: "/can-giup", icon: "🙋", title: "Cần người giúp?", desc: "Gửi yêu cầu để được kết nối." },
      { href: "/tai-khoan", icon: "👤", title: "Tài khoản", desc: "Đăng nhập, xem gói." },
      { href: "/rieng-tu", icon: "🔒", title: "Quyền riêng tư", desc: "App lưu gì, không lưu gì." },
      { href: "/mien-tru", icon: "ℹ️", title: "Miễn trừ trách nhiệm", desc: "Giới hạn của thông tin trong app." },
      { href: "/dieu-khoan", icon: "📄", title: "Điều khoản", desc: "Điều khoản sử dụng." },
    ],
  },
];

export default function ThemPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-extrabold text-foreground">Thêm</h1>
      <div className="mt-6 space-y-8">
        {GROUPS.map((group) => (
          <section key={group.title}>
            <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">{group.title}</h2>
            <ul className="space-y-2">
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="flex min-h-16 items-center gap-4 rounded-2xl border-2 border-border bg-surface p-3 transition-colors hover:border-accent/50">
                    <span className="text-2xl" aria-hidden>
                      {item.icon}
                    </span>
                    <span>
                      <span className="block text-base font-bold text-foreground">{item.title}</span>
                      <span className="block text-sm text-muted">{item.desc}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
