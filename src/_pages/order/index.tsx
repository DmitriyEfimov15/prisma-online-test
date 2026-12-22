"use client";
import { useState } from "react";
import { useStore } from "zustand";
import { createOrderStore } from "./model";
import { SwitchDemo } from "@/features/switch-demo";
import { getOrder } from "@/entities/order";
import { OrderSummary } from "@/widgets/order-summary";
import { OrderItems } from "@/widgets/order-items";
export function OrderPage() {
  const [store] = useState(createOrderStore);
  const { stage, filter, switchStage, setFilter } = useStore(store);
  const order = getOrder(stage);
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <div className="brand">
            <svg aria-hidden width="38" height="36" viewBox="0 0 38 36">
              <path
                fill="#ff4556"
                d="M10 1h20l7 8-5 13H16l3-8h7l2-5H7zM6 13h9L8 35H0z"
              />
            </svg>
            Plazma <span>online</span>
          </div>
          <SwitchDemo stage={stage} onChange={switchStage} />
        </div>
      </header>
      <main className="wrap">
        <OrderSummary order={order} />
        <OrderItems order={order} filter={filter} onFilter={setFilter} />
      </main>
    </>
  );
}
