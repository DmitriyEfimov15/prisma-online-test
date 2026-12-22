import type { ReactNode } from "react";
import "@fontsource-variable/manrope/index.css";
import "@/_app/globals.css";
export const metadata = {
  title: "Заявка №853933 · Plazma online",
  description: "Учебный кабинет покупателя",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
