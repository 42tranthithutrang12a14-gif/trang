import Link from "next/link";
import type { Metadata } from "next";
import loTrinhJson from "@/content/lo-trinh.json";
import ledgerJson from "@/content/so-ke-toan.json";
import { StageTiles } from "@/components/stage-tiles";
import { TodayCard } from "@/components/today-card";
import type { LedgerSpec } from "@/lib/so-ke-toan";
import type { LedgerCore } from "@/lib/so-thu-chi/common";

export const metadata: Metadata = {
  title: "Sổ tay cho người mới kinh doanh: ghi sổ, việc cần làm, thuế bằng tiếng người",
};

const LEDGER = ledgerJson as LedgerSpec;
const CORE: LedgerCore = { income_groups: LEDGER.income_groups, expense_groups: LEDGER.expense_groups, funds: LEDGER.funds };
const STAGES = (loTrinhJson as { stages: { id: string; icon: string; title: string; desc: string }[] }).stages;

const PROMISES = [
  { icon: "💸", title: "Miễn phí", text: "Ghi sổ, xem việc cần làm, tải file đều không cần tạo tài khoản." },
  { icon: "🗣️", title: "Nói tiếng người", text: "Chữ thường, câu ngắn. Điều luật để ở phần \"Căn cứ\", không chen vào việc bạn cần làm." },
  { icon: "📱", title: "Dữ liệu ở trên máy bạn", text: "Sổ lưu ngay trong trình duyệt. Không đòi số căn cước, mật khẩu ngân hàng hay thông tin thẻ." },
  { icon: "🧭", title: "Nói thật chỗ chưa chắc", text: "Chỗ nào chưa đối chiếu văn bản gốc, chưa có người có chứng chỉ rà soát, app ghi rõ. Việc rủi ro cao thì nói vì sao nên hỏi cơ quan thuế hoặc kế toán." },
];

const TRADES = [
  { id: "ban-le", icon: "🛍️", label: "Bán lẻ" },
  { id: "an-uong", icon: "🍜", label: "Quán ăn, cà phê" },
  { id: "dich-vu", icon: "🔧", label: "Dịch vụ" },
  { id: "san-xuat", icon: "🏭", label: "Sản xuất" },
  { id: "vat-lieu-xay-dung", icon: "🧱", label: "Vật liệu xây dựng" },
  { id: "ban-online", icon: "📦", label: "Bán online" },
];

const FAQS = [
  {
    q: "App này có phải dịch vụ kế toán không?",
    a: "Không. Đây là công cụ ghi sổ và bản hướng dẫn tham khảo. Nội dung chưa được người có chứng chỉ hành nghề rà soát. Với trường hợp cụ thể của công ty bạn, hãy đối chiếu văn bản gốc hoặc hỏi cơ quan thuế, kế toán.",
  },
  {
    q: "Dữ liệu sổ của tôi nằm ở đâu?",
    a: "Trên máy này, trong trình duyệt. Không ai khác xem được và cũng không ai giữ giúp bạn, nên hãy tải bản sao lưu đều đặn. Chỉ khi bạn bấm tải file Excel, sổ được gửi tạm lên máy chủ để tạo file rồi xóa ngay, không lưu lại.",
  },
  {
    q: "Tôi chưa biết gì về kế toán, dùng được không?",
    a: "Được. Mỗi khoản chỉ cần số tiền và nơi tiền nằm. Chọn việc vừa làm (bán hàng, nhập hàng, trả lương...) là app tự xếp vào đúng chỗ. Chỗ nào ghi thiếu, app nhắc bằng chữ dễ hiểu.",
  },
  {
    q: "Ai làm kế toán cho công ty cần điều kiện gì?",
    a: "Luật có quy định riêng về người làm kế toán. Xem việc \"Tự làm kế toán: mở sổ và ghi chép\" trong danh sách Từ 0 - đến 1, có ghi điều kiện và nguồn. Chưa chắc thì hỏi cơ quan thuế hoặc kế toán, vì đây là chỗ rủi ro cao.",
  },
];

export default function HomePage() {
  return (
    <div>
      <TodayCard core={CORE} />

      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-3xl px-4 py-10 text-center md:py-20">
          <p className="text-sm font-semibold text-accent">Miễn phí · Không cần tài khoản · Dùng trên điện thoại</p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight text-foreground md:text-5xl">Làm ăn nhỏ, đừng để giấy tờ làm khó bạn.</h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted">
            Ghi tiền bán hàng và tiền chi ngay trên điện thoại. Biết việc nào cần làm trước. Hiểu thuế bằng tiếng người.
          </p>
          <div className="mx-auto mt-7 grid max-w-md gap-3">
            <Link href="/so-thu-chi" className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-accent px-6 text-base font-extrabold text-white shadow-sm transition-colors hover:bg-accent-dark">
              <span aria-hidden>📒</span> Mở sổ thu chi
            </Link>
            <Link href="/lo-trinh" className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-accent/30 bg-surface px-6 text-base font-bold text-accent transition-colors hover:border-accent">
              <span aria-hidden>🧭</span> Tôi cần làm gì trước?
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-10">
        <h2 className="text-xl font-extrabold text-foreground">Bạn đang ở đâu?</h2>
        <p className="mb-4 mt-1 text-sm text-muted">Chọn một ô. Sổ tay chỉ ra việc tiếp theo và cách làm từng bước.</p>
        <StageTiles stages={STAGES} />
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-4xl px-4 py-10">
          <h2 className="text-xl font-extrabold text-foreground">Bạn bán gì? Xem cách ghi sổ cho đúng</h2>
          <p className="mb-4 mt-1 text-sm text-muted">Mỗi nghề có chỗ khó riêng: công nợ, hàng tồn, tiền sàn, bán chịu. Bấm vào nghề của bạn.</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {TRADES.map((trade) => (
              <Link
                key={trade.id}
                href={`/cach-ghi#${trade.id}`}
                className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-border bg-background px-4 py-3 text-sm font-bold text-foreground transition-colors hover:border-accent/50"
              >
                <span className="text-2xl" aria-hidden>
                  {trade.icon}
                </span>
                {trade.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-10">
        <h2 className="text-xl font-extrabold text-foreground">Sổ tay đứng về phía người mới kinh doanh</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {PROMISES.map((promise) => (
            <div key={promise.title} className="rounded-2xl border-2 border-border bg-surface p-5">
              <span className="text-3xl" aria-hidden>
                {promise.icon}
              </span>
              <h3 className="mt-2 text-base font-bold text-foreground">{promise.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{promise.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-4xl px-4 py-10">
          <h2 className="text-xl font-extrabold text-foreground">Dùng thế nào, trong 3 bước</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-3">
            {[
              ["Ghi mỗi khoản", "Bán hàng, chi tiền, bán chịu: gõ số tiền, chọn nơi tiền nằm. Mất khoảng 10 giây."],
              ["Xem sổ nói gì", "Tiền đang có, khách nợ, mình nợ, lãi tạm tính. Dòng nào thiếu giấy tờ, sổ nhắc ngay."],
              ["Cuối tháng", "Kiểm kê hàng, đếm tiền thật, tải file Excel đầy đủ để đưa cho kế toán hoặc lưu hồ sơ."],
            ].map(([title, text], index) => (
              <li key={title} className="flex gap-3 sm:flex-col">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-accent text-base font-bold text-white">{index + 1}</span>
                <span>
                  <span className="block text-base font-bold text-foreground">{title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10">
        <h2 className="text-xl font-extrabold text-foreground">Câu hỏi thường gặp</h2>
        <div className="mt-5 space-y-3">
          {FAQS.map((faq) => (
            <details key={faq.q} className="rounded-2xl border-2 border-border bg-surface px-4 py-1">
              <summary className="min-h-12 cursor-pointer py-3 text-base font-bold text-foreground">{faq.q}</summary>
              <p className="pb-4 text-sm leading-relaxed text-muted">{faq.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          Muốn kiểm tra công ty còn thiếu gì?{" "}
          <Link href="/kham" className="font-semibold text-accent hover:underline">
            Làm bài khám 5 phút
          </Link>
        </p>
      </section>
    </div>
  );
}
