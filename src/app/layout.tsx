import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "https://sotay.dn"),
  title: {
    default: "Sổ tay DN Siêu nhỏ — Thuế, kế toán, pháp lý cho doanh nghiệp",
    template: "%s — Sổ tay DN Siêu nhỏ",
  },
  description:
    "Ghi tiền bán hàng, tiền chi, công nợ ngay trên điện thoại. Biết việc nào cần làm trước. Hiểu thuế bằng tiếng người. Miễn phí, dữ liệu nằm trên máy bạn.",
  openGraph: {
    locale: "vi_VN",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
