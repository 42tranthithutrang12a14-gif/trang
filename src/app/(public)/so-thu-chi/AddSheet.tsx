"use client";

import { useMemo, useState } from "react";
import { DEFAULT_VAT_RATES, DOC, FUND_DEBT, VAT_DIRECT, type LedgerCore } from "@/lib/so-thu-chi/common";
import { today, type Book, type BookEntry } from "@/lib/so-thu-chi/book";
import {
  EVENTS,
  EVENT_BY_ID,
  buildEntries,
  emptyForm,
  validate,
  vatInside,
  type EventDef,
  type EventForm,
  type EventId,
} from "@/lib/so-thu-chi/events";
import { Chip, Field, Money, MoneyInput, Sheet, inputClass, money } from "./ui";

export type Person = { name: string; balance: number };

export type Preset = { event?: EventId; partner?: string; amount?: number; /** Show only money in, or only money out, in the list of events. */ only?: "in" | "out" };

type Props = {
  core: LedgerCore;
  book: Book;
  open: boolean;
  preset?: Preset;
  /** Customers who owe, and suppliers we owe, biggest first. */
  customers: Person[];
  suppliers: Person[];
  /** Every name typed so far. */
  names: string[];
  onClose: () => void;
  onSave: (entries: BookEntry[], form: EventForm) => void;
};

const VAT_CHOICES = DEFAULT_VAT_RATES.filter((rate) => rate > 0);

function defaultDate(book: Book): string {
  const now = today();
  if (Number(now.slice(0, 4)) === book.year) return now;
  return `${book.year}-12-31`;
}

/** The fund used last for money in or out, so the usual choice is already picked. */
function usualFund(book: Book, side: "in" | "out"): string {
  const funds = book.funds.filter(Boolean);
  for (let i = book.entries.length - 1; i >= 0; i--) {
    const entry = book.entries[i];
    if (entry.fund !== FUND_DEBT && funds.includes(entry.fund) && (side === "in" ? entry.in : entry.out)) return entry.fund;
  }
  return funds[0] ?? "";
}

function startForm(def: EventDef, props: Props): EventForm {
  const { book, core, preset } = props;
  const form = emptyForm(def.id, defaultDate(book));
  const groups = def.groups(core, book);
  form.group = groups.length === 1 ? groups[0] : groups.includes(book.revenueGroup) && def.id.startsWith("ban") ? book.revenueGroup : "";
  if (def.side !== "move") form.fund = def.fund ? usualFund(book, def.side) : "";
  if (def.side === "move") {
    const funds = book.funds.filter(Boolean);
    form.fund = funds[1] ?? funds[0] ?? "";
    form.toFund = funds[0] ?? "";
  }
  if (def.credit === "always") form.credit = true;
  if (preset?.partner) form.partner = preset.partner;
  if (preset?.amount) form.amount = preset.amount;
  return form;
}

export function AddSheet(props: Props) {
  const { book, core, open, preset, customers, suppliers, names, onClose, onSave } = props;
  const [step, setStep] = useState<"pick" | "form">(preset?.event ? "form" : "pick");
  const [form, setForm] = useState<EventForm | null>(() => (preset?.event ? startForm(EVENT_BY_ID.get(preset.event)!, props) : null));
  const [error, setError] = useState<string | null>(null);
  const def = form ? EVENT_BY_ID.get(form.event) : undefined;
  const funds = book.funds.filter(Boolean);
  const direct = book.method === VAT_DIRECT;

  const groups = useMemo(() => (def ? def.groups(core, book) : []), [def, core, book]);
  const groupExample = useMemo(() => {
    const all = [...core.income_groups, ...core.expense_groups];
    return (name: string) => all.find((g) => g.name === name)?.example ?? "";
  }, [core]);

  if (!open) return null;

  const choose = (id: EventId) => {
    setForm(startForm(EVENT_BY_ID.get(id)!, props));
    setError(null);
    setStep("form");
  };
  const update = (patch: Partial<EventForm>) => {
    setForm((current) => {
      if (!current) return current;
      const next = { ...current, ...patch };
      // Keep the VAT in step with the amount when a rate is picked.
      if (("amount" in patch || "vatRate" in patch) && next.vatRate !== null) next.vat = vatInside(next.amount, next.vatRate);
      // A typed invoice number means the paper is an invoice, unless the user chose another paper.
      if ("invoice" in patch && patch.invoice && !next.docType) next.docType = DOC.invoice;
      return next;
    });
    setError(null);
  };

  const submit = () => {
    if (!form || !def) return;
    const problem = validate(form, def, book);
    if (problem) {
      setError(problem);
      return;
    }
    onSave(buildEntries(form, def, book, core), form);
  };

  const credit = def ? def.credit === "always" || form?.credit : false;
  const suggestions = def?.suggest === "customers" ? customers : def?.suggest === "suppliers" ? suppliers : [];
  const picked = suggestions.find((person) => person.name.toLowerCase() === (form?.partner ?? "").trim().toLowerCase());

  const title = step === "pick" || !def ? (preset?.only === "in" ? "Tiền vào: việc gì?" : preset?.only === "out" ? "Tiền ra: việc gì?" : "Bạn vừa làm gì?") : def.title;

  return (
    <Sheet open={open} onClose={onClose} title={title} back={step === "form" && !preset?.event ? () => setStep("pick") : undefined}>
      {step === "pick" && (
        <div className="space-y-6">
          {(
            [
              ["in", "Tiền vào", "text-success"],
              ["out", "Tiền ra", "text-danger"],
              ["move", "Chuyển tiền", "text-accent"],
            ] as const
          )
            .filter(([side]) => !preset?.only || side === preset.only)
            .map(([side, heading, color]) => (
            <section key={side}>
              <h3 className={`mb-2 text-sm font-bold uppercase tracking-wide ${color}`}>{heading}</h3>
              <div className="grid grid-cols-2 gap-2.5">
                {EVENTS.filter((event) => event.side === side).map((event) => (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => choose(event.id)}
                    className="flex min-h-[104px] flex-col items-start gap-1 rounded-2xl border-2 border-border bg-surface p-3 text-left transition-colors hover:border-accent/50 active:bg-accent/5"
                  >
                    <span className="text-2xl" aria-hidden>
                      {event.icon}
                    </span>
                    <span className="text-sm font-bold leading-snug text-foreground">{event.title}</span>
                    <span className="text-xs leading-snug text-muted">{event.hint}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {step === "form" && form && def && (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <Field label={def.side === "move" ? "Số tiền chuyển" : def.side === "in" ? "Số tiền nhận" : "Số tiền chi"}>
            <MoneyInput big autoFocus value={form.amount} onChange={(amount) => update({ amount })} label="Số tiền" />
          </Field>

          {groups.length > 1 && (
            <Field label="Loại">
              <div className="flex flex-wrap gap-2">
                {groups.map((name) => (
                  <Chip key={name} active={form.group === name} onClick={() => update({ group: name })}>
                    {def.groupLabel?.[name] ?? name}
                  </Chip>
                ))}
              </div>
              {form.group && groupExample(form.group) && <p className="mt-2 text-xs leading-relaxed text-muted">{groupExample(form.group)}</p>}
            </Field>
          )}

          {def.credit === "choice" && (
            <Field label="Đã trả tiền chưa?">
              <div className="flex gap-2">
                <Chip active={!form.credit} onClick={() => update({ credit: false })}>
                  Trả luôn
                </Chip>
                <Chip active={form.credit} onClick={() => update({ credit: true })}>
                  Chưa trả (ghi nợ)
                </Chip>
              </div>
            </Field>
          )}
          {def.credit === "always" && (
            <p className="rounded-xl bg-accent/5 px-3 py-2 text-xs leading-relaxed text-foreground">
              Khách chưa trả tiền nên sổ chưa tăng tiền. Khi khách trả, ghi một dòng &ldquo;Khách trả nợ&rdquo;.
            </p>
          )}

          {def.side === "move" && (
            <>
              <Field label="Chuyển từ">
                <div className="flex flex-wrap gap-2">
                  {funds.map((name) => (
                    <Chip key={name} active={form.fund === name} onClick={() => update({ fund: name })}>
                      {name}
                    </Chip>
                  ))}
                </div>
              </Field>
              <Field label="Chuyển sang">
                <div className="flex flex-wrap gap-2">
                  {funds.map((name) => (
                    <Chip key={name} active={form.toFund === name} onClick={() => update({ toFund: name })}>
                      {name}
                    </Chip>
                  ))}
                </div>
              </Field>
            </>
          )}

          {def.fund && !credit && (
            <Field label={def.side === "in" ? "Tiền nhận vào đâu?" : "Trả bằng gì?"}>
              <div className="flex flex-wrap gap-2">
                {funds.map((name) => (
                  <Chip key={name} active={form.fund === name} onClick={() => update({ fund: name })}>
                    {name}
                  </Chip>
                ))}
              </div>
            </Field>
          )}

          {(def.partner !== "no" || credit) && (
            <Field label={def.partnerLabel ?? (credit ? "Tên người này" : "Tên (không bắt buộc)")}>
              {suggestions.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-2">
                  {suggestions.slice(0, 6).map((person) => (
                    <Chip key={person.name} active={form.partner.trim().toLowerCase() === person.name.toLowerCase()} onClick={() => update({ partner: person.name })}>
                      {person.name} · {money(person.balance)}
                    </Chip>
                  ))}
                </div>
              )}
              <input
                value={form.partner}
                onChange={(event) => update({ partner: event.target.value })}
                list="ten-da-go"
                autoComplete="off"
                placeholder={credit || def.partner === "required" ? "Gõ tên" : "Có thể bỏ trống"}
                className={inputClass}
              />
              <datalist id="ten-da-go">
                {names.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              {picked && (
                <p className="mt-2 text-xs text-muted">
                  {def.suggest === "customers" ? "Khách này đang nợ" : "Bạn đang nợ người này"} <Money value={picked.balance} className="font-semibold text-foreground" />.{" "}
                  <button type="button" onClick={() => update({ amount: picked.balance })} className="font-semibold text-accent hover:underline">
                    Điền đủ số này
                  </button>
                </p>
              )}
            </Field>
          )}

          <Field label="Ngày">
            <input
              type="date"
              value={form.date}
              min={`${book.year}-01-01`}
              max={`${book.year}-12-31`}
              onChange={(event) => update({ date: event.target.value })}
              className={inputClass}
            />
          </Field>

          {def.papers && (
            <details className="rounded-2xl border-2 border-border bg-surface px-3 py-2" open={form.docType !== "" || form.invoice !== ""}>
              <summary className="min-h-10 cursor-pointer py-2 text-sm font-semibold text-accent">Hóa đơn, giấy tờ (không bắt buộc)</summary>
              <div className="space-y-4 pb-3 pt-1">
                {def.side === "out" && (
                  <Field label="Có giấy tờ gì?" hint="Chi phí có giấy tờ thì dễ được tính vào chi phí khi tính thuế. Chọn Không có cũng được, sổ sẽ nhắc bạn.">
                    <div className="flex flex-wrap gap-2">
                      {Object.values(DOC).map((doc) => (
                        <Chip key={doc} active={form.docType === doc} onClick={() => update({ docType: form.docType === doc ? "" : doc })}>
                          {doc}
                        </Chip>
                      ))}
                    </div>
                  </Field>
                )}
                <Field label="Số hóa đơn">
                  <input value={form.invoice} onChange={(event) => update({ invoice: event.target.value })} autoComplete="off" placeholder="Ví dụ 0000123" className={inputClass} />
                </Field>
                {!direct && (
                  <Field label="Thuế GTGT ghi trên hóa đơn" hint="Số tiền ở trên là số đã gồm thuế. Chọn mức thuế, app tự tính tiền thuế.">
                    <div className="flex flex-wrap gap-2">
                      <Chip active={form.vatRate === 0} onClick={() => update({ vatRate: 0, vat: 0 })}>
                        Không có thuế
                      </Chip>
                      {VAT_CHOICES.map((rate) => (
                        <Chip key={rate} active={form.vatRate === rate} onClick={() => update({ vatRate: rate })}>
                          {Math.round(rate * 100)}%
                        </Chip>
                      ))}
                      <Chip active={form.vatRate === null} onClick={() => update({ vatRate: null })}>
                        Số khác
                      </Chip>
                    </div>
                    {form.vatRate === null ? (
                      <div className="mt-2">
                        <MoneyInput value={form.vat} onChange={(vat) => update({ vat })} label="Tiền thuế GTGT" />
                      </div>
                    ) : (
                      form.vat > 0 && (
                        <p className="mt-2 text-xs text-muted">
                          Tiền thuế: <Money value={form.vat} className="font-semibold text-foreground" />
                        </p>
                      )
                    )}
                  </Field>
                )}
                {direct && <p className="text-xs leading-relaxed text-muted">Bạn đang chọn tính thuế GTGT trực tiếp, nên không cần ghi tiền thuế trên hóa đơn.</p>}
              </div>
            </details>
          )}

          <Field label="Ghi chú (không bắt buộc)">
            <input value={form.content} onChange={(event) => update({ content: event.target.value })} autoComplete="off" placeholder="Ví dụ: tiền hàng ngày 12" className={inputClass} />
          </Field>

          {error && (
            <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-sm font-medium text-danger">
              {error}
            </p>
          )}

          <div className="sticky bottom-0 -mx-4 border-t border-border bg-background px-4 pb-1 pt-3">
            <button type="submit" className="min-h-14 w-full rounded-2xl bg-accent text-base font-bold text-white transition-colors hover:bg-accent-dark">
              Lưu
            </button>
          </div>
        </form>
      )}
    </Sheet>
  );
}
