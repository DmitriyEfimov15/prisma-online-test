import { Check, ChevronDown, Download } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { payer, number, rub, stages, type Order } from "@/entities/order";

const messages = [
  [
    "Получили все 10 позиций. Дальше проверим наличие и цены.",
    "Пока от вас ничего не требуется.",
  ],
  [
    "Подобрали 4 позиции из 10. Уточняем цены и сроки по остальным.",
    "Счёт появится, когда подготовим предложение.",
  ],
  [
    "Уточняем цену на тройник DN160/110 45° · 4 шт.",
    "Когда закончим подбор, обновим счёт. Пока от вас ничего не требуется.",
  ],
  [
    "Подобрали все 10 позиций и обновили счёт.",
    "Проверьте состав и сроки отгрузки. Данные по тройнику учебные.",
  ],
];
function Details() {
  return (
    <Dialog>
      <DialogTrigger className="inline-flex items-center gap-1 font-bold text-neutral-800 hover:underline">
        Реквизиты <ChevronDown size={15} />
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Покупатель и плательщик</DialogTitle>
        <strong>{payer.name}</strong>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
          {Object.entries({
            ИНН: payer.inn,
            КПП: payer.kpp,
            Адрес: payer.address,
            "Эл. почта": payer.email,
          }).map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-neutral-600">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <DialogDescription>{payer.note}</DialogDescription>
      </DialogContent>
    </Dialog>
  );
}
export function OrderSummary({ order }: { order: Order }) {
  const { stage, total, matched, invoice, payment } = order;
  return (
    <>
      <div className="heading">
        <h1>Заявка №{number}</h1>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-600">
          {payer.name}
          <Details />
        </div>
      </div>
      <section
        className="summary panel"
        aria-label="Обработка заявки"
        aria-live="polite"
      >
        <div className="progress">
          <h2>
            <i />
            {stages[stage]}
          </h2>
          <ol>
            {["Получена", "Подбор", "Подобрано 9 из 10", "Подбор завершён"].map(
              (s, i) => (
                <li
                  key={s}
                  aria-current={i === stage ? "step" : undefined}
                  className={i < stage ? "done" : ""}
                >
                  <span>
                    {i < stage ? <Check size={15} strokeWidth={3} /> : i + 1}
                  </span>
                  {s}
                </li>
              ),
            )}
          </ol>
          <p>{messages[stage][0]}</p>
          <p className="mt-1 text-neutral-600">{messages[stage][1]}</p>
        </div>
        <aside>
          <div className="flex items-center justify-between gap-2">
            <span>
              {matched
                ? "За " + matched + (matched === 4 ? " позиции" : " позиций")
                : "Сумма заявки"}
            </span>
            <span className="status">{payment ?? "Счёт не выставлен"}</span>
          </div>
          <strong className="price">
            {total === null ? "Уточняется" : rub(total)}
          </strong>
          <p>
            {stage === 3
              ? "Итог по всем товарам."
              : stage === 0
                ? "Здесь появится стоимость подобранных товаров."
                : "Сумма может измениться."}
          </p>
          {invoice && (
            <>
              <Button asChild className="download">
                <a
                  download={invoice.filename}
                  href={"/invoices/" + invoice.filename}
                >
                  <Download />
                  Скачать счёт · PDF
                </a>
              </Button>
              <p className="text-center text-xs">
                Учебный счёт · Не для оплаты
              </p>
            </>
          )}
        </aside>
      </section>
    </>
  );
}
