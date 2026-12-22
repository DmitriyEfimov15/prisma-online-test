import fsd from "@feature-sliced/steiger-plugin";
import { defineConfig } from "steiger";
export default defineConfig([
  ...fsd.configs.recommended,
  // В одностраничном кабинете согласованные виджеты и деморежим имеют одну страницу-потребителя.
  { rules: { "fsd/insignificant-slice": "warn" } },
]);
