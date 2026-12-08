import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.env.SGDJ_EVIDENCE_URL || "http://127.0.0.1:3000";
const response = await fetch(base + "/api/dados");
if (!response.ok)
  throw new Error("Inicie a demonstração antes de capturar evidências.");
const data = await response.json();
const demand = data.demands.find((d) => d.requests.some((r) => r.response));
const request = demand?.requests.find((r) => r.response);
const legalCase = data.demands.find((d) =>
  d.flows.some((f) => f.stage === "ASSINATURA"),
);
if (!demand || !request || !legalCase)
  throw new Error(
    "Execute o seed para disponibilizar os cenários de demonstração.",
  );
await mkdir("docs/evidencias", { recursive: true });
const browser = await chromium.launch({
  channel: process.env.SGDJ_BROWSER_CHANNEL || undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1512, height: 982 },
  });
  const views = [
    ["/", "01-painel-desktop"],
    [`/demandas/${demand.id}?aba=documentos`, "02-dossie-desktop"],
    [`/solicitacoes/${request.id}`, "03-solicitacao-resposta"],
    ["/pareceres", "04-pareceres"],
    [`/demandas/${legalCase.id}?aba=fluxo`, "05-fluxo-juridico"],
    ["/demandas?q=minuta", "06-demandas-filtradas"],
    ["/", "07-painel-mobile"],
    ["/demandas?q=nenhum-registro-de-evidencia", "08-demandas-mobile-vazio"],
  ];
  for (const [route, filename] of views) {
    if (filename.includes("mobile"))
      await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + route);
    await page.locator("h1").waitFor();
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement)
        document.activeElement.blur();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    await page.screenshot({
      path: `docs/evidencias/${filename}.png`,
      fullPage: true,
    });
    console.log(`Captura gerada: ${filename}.png`);
  }
} finally {
  await browser.close();
}
