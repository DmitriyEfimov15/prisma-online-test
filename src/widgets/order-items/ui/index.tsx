import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/ui/tabs";
import { rub, type Order, type Filter } from "@/entities/order";
export function OrderItems({
  order,
  filter,
  onFilter,
}: {
  order: Order;
  filter: Filter;
  onFilter: (v: Filter) => void;
}) {
  const { items, matched } = order;
  const visible = items.filter(
    (item) =>
      filter === "all" || Boolean(item.offer) === (filter === "matched"),
  );
  return (
    <Tabs
      value={filter}
      onValueChange={(value) => onFilter(value as Filter)}
      className="products"
    >
      <div className="toolbar">
        <h2>Товары</h2>
        <TabsList aria-label="Фильтр товаров">
          <TabsTrigger value="all">Все {items.length}</TabsTrigger>
          <TabsTrigger value="matched">Подобраны {matched}</TabsTrigger>
          <TabsTrigger value="pending">
            В подборе {items.length - matched}
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value={filter} className="panel">
        {visible.length === 0 ? (
          <p className="p-8 text-center">
            {filter === "pending"
              ? "Все товары подобраны"
              : "Пока нет подобранных товаров"}
          </p>
        ) : (
          <table aria-label="Позиции заявки">
            <thead>
              <tr>
                {[
                  "№",
                  "Предложение и ваш запрос",
                  "Кол-во",
                  "Цена",
                  "Отгрузка",
                  "Сумма",
                ].map((t) => (
                  <th key={t} scope="col">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map(({ id, offer, clientName, quantity, unit }) => (
                <tr key={id} className={!offer ? "pending" : ""}>
                  <td>{id}</td>
                  <td>
                    <strong>{offer?.supplierName ?? "Ожидает подбора"}</strong>
                    <small>Ваш запрос · {clientName}</small>
                  </td>
                  <td>
                    {quantity} {unit}
                  </td>
                  <td>
                    {offer ? (
                      <>
                        <span className="md:hidden">× </span>
                        {rub(offer.unitPriceKopecks)}
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    {offer?.shippingEta ? (
                      <>
                        <span className="md:hidden">Отгрузка через </span>
                        {offer.shippingEta
                          .split(" после")[0]
                          .replace("-", "–")
                          .replace("рабочих", "раб.")}{" "}
                        <small>после оплаты</small>
                      </>
                    ) : (
                      "Срок уточняется"
                    )}
                  </td>
                  <td>{offer ? rub(offer.total) : "Уточняем"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TabsContent>
    </Tabs>
  );
}
