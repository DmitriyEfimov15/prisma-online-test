import { describe, it, expect } from "vitest";
import { getOrder, type Stage } from "../src/entities/order";
import { createOrderStore } from "../src/_pages/order/model";
import source from "../materials/order.json";

describe("Заявка", () => {
  it.each([0, 1, 2, 3] as Stage[])("Сценарий %i", (stage) => {
    const order = getOrder(stage);
    expect(order.matched).toBe([0, 4, 9, 10][stage]);
    expect(order.items).toHaveLength(10);
    expect(order.total).toBe([null, 5473400, 13178600, 13678600][stage]);
    expect(order.invoice?.filename).toBe(
      [undefined, undefined, "invoice-demo.pdf", "invoice-final.pdf"][stage],
    );
    expect(order.payment).toBe(stage < 2 ? null : "Не оплачено");
  });
  it("Сверяет исходные строки с предложениями", () => {
    getOrder(2).items.forEach(({ offer }, i) =>
      expect(offer?.total ?? null).toBe(source.items[i].lineTotalKopecks),
    );
  });
  it("Смена сценария сбрасывает фильтр", () => {
    const store = createOrderStore();
    expect(store.getState().stage).toBe(2);
    store.getState().setFilter("pending");
    expect(store.getState().filter).toBe("pending");
    store.getState().switchStage(3);
    expect(store.getState()).toMatchObject({ stage: 3, filter: "all" });
  });
});
