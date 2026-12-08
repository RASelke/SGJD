import type { Metadata } from "next";
import { Suspense } from "react";
import { Application } from "@/components/application";
import "./globals.css";
export const metadata: Metadata = {
  title: "SGDJ · Assessoria Jurídica",
  description:
    "Protótipo acadêmico de gestão de demandas jurídicas — dados fictícios.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <Suspense fallback={<p className="loading">Carregando SGDJ…</p>}>
          <Application />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
