/**
 * One slim line at the top of a page that shows unverified content (local and Vercel preview builds only).
 * It says what the label on each item means, without taking the first screen of a phone.
 */
export function DraftBanner() {
  return (
    <p
      role="note"
      className="mb-5 flex items-center justify-center gap-2 rounded-full border border-warning-border bg-warning-bg px-3 py-1.5 text-center text-xs font-semibold leading-snug text-warning"
    >
      <span aria-hidden>⚠</span>
      Nội dung mẫu chưa xác minh, chỉ để thử nghiệm
    </p>
  );
}
