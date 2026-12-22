import { createStore } from "zustand/vanilla";
import type { Stage, Filter } from "../../entities/order";
type State = {
  stage: Stage;
  filter: Filter;
  switchStage: (stage: Stage) => void;
  setFilter: (filter: Filter) => void;
};
export const createOrderStore = () =>
  createStore<State>((set) => ({
    stage: 2,
    filter: "all",
    switchStage: (stage) => set({ stage, filter: "all" }),
    setFilter: (filter) => set({ filter }),
  }));
