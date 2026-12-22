import source from "../../../../materials/order.json";
import example from "./demo.json";

export const stages = [
  "Заявка получена",
  "Подбираем товары",
  "Подобрано 9 из 10",
  "Подбор завершён",
] as const;
export type Stage = 0 | 1 | 2 | 3;
export const payer = source.payer;
export const number = source.number;
export const rub = (kopecks: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 0,
  }).format(kopecks / 100);
export function getOrder(stage: Stage) {
  const count = [0, 4, source.processedCount, source.totalCount][stage];
  const items = source.items.map((row, index) => {
    const { id, quantity, unit, clientName } = row;
    const request = { id, quantity, unit, clientName };
    if (index >= count) return { ...request, offer: null };
    const product = row.status === "pending" ? example : row;
    const { supplierName, unitPriceKopecks, shippingEta } = product;
    if (!supplierName || unitPriceKopecks === null)
      throw Error("Нет данных предложения №" + id);
    return {
      ...request,
      offer: {
        supplierName,
        unitPriceKopecks,
        shippingEta,
        total: unitPriceKopecks * quantity,
      },
    };
  });
  const matched = items.filter((item) => item.offer).length;
  const total = matched
    ? items.reduce((sum, item) => sum + (item.offer?.total ?? 0), 0)
    : null;
  const invoice =
    stage === 3
      ? { number: "DEMO-" + number + "-2", filename: "invoice-final.pdf" }
      : stage === 2
        ? source.invoice
        : null;
  return {
    stage,
    items,
    matched,
    total,
    invoice,
    payment:
      invoice && source.paymentStatus === "unpaid" ? "Не оплачено" : null,
  };
}
export type Order = ReturnType<typeof getOrder>;
export type Filter = "all" | "matched" | "pending";
