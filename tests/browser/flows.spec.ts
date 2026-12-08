import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const evidence = "test-results/evidencias";
test("Cadastro de contato pelo formulário", async ({ page }) => {
  await page.goto("/demandas/nova");
  await page
    .locator("summary")
    .filter({ hasText: "Cadastrar contato fictício" })
    .click();
  await page
    .getByLabel("Nome do contato")
    .fill("Contato fictício do navegador");
  await page.getByLabel("Setor / instituição").fill("Setor de demonstração");
  await page.getByLabel("Campus / unidade fictícia").fill("Campus Exemplo");
  await page
    .getByRole("button", { name: "Cadastrar contato", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("cadastrado");
});
test("Fluxos da Assessoria em desktop: cadastro, dossiê, resposta, fluxo e parecer", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  await page.setViewportSize({ width: 1512, height: 982 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Painel de acompanhamento" }),
  ).toBeVisible();
  await mkdir(evidence, { recursive: true });
  await page.screenshot({
    path: `${evidence}/01-painel-desktop.png`,
    fullPage: true,
  });
  await page
    .getByRole("link", { name: "Nova demanda", exact: false })
    .first()
    .click();
  await page
    .getByLabel("Assunto", { exact: false })
    .first()
    .fill("Demanda fictícia do fluxo de navegador");
  await page
    .getByLabel("Descrição")
    .fill("Cenário sintético criado pelo teste de navegação da Assessoria.");
  await page.getByLabel("Prazo inicial em dias").fill("2");
  await page
    .getByRole("button", { name: "Cadastrar demanda", exact: true })
    .click();
  await expect(page).toHaveURL(/\/demandas\/\d+/);
  await expect(
    page.getByRole("heading", {
      name: "Demanda fictícia do fluxo de navegador",
    }),
  ).toBeVisible();
  const demandUrl = page.url();
  await page
    .locator("summary")
    .filter({ hasText: "Editar informações da demanda" })
    .click();
  await page
    .getByLabel("Assunto")
    .fill("Demanda fictícia do fluxo de navegador — editada");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByRole("heading", { name: /editada/ })).toBeVisible();
  await page.locator("summary").filter({ hasText: "Prorrogar prazo" }).click();
  await page.getByLabel("Quantidade de dias").fill("5");
  await page
    .getByLabel("Justificativa")
    .fill("Prorrogação fictícia demonstrada pelo navegador.");
  await page
    .getByRole("button", { name: "Registrar prazo", exact: true })
    .click();
  await expect(page.getByRole("cell", { name: /Anterior/ })).toBeVisible();
  await page.getByRole("link", { name: "Documentos", exact: true }).click();
  await page
    .locator("summary")
    .filter({ hasText: "Anexar documento fictício" })
    .click();
  await page.getByLabel("Arquivo fictício").setInputFiles({
    name: "arquivo-ficticio.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Arquivo sintético enviado pelo navegador."),
  });
  await page
    .getByRole("button", { name: "Anexar documento", exact: true })
    .click();
  await expect(
    page.getByText("arquivo-ficticio.txt", { exact: true }),
  ).toBeVisible();
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("link", { name: "Baixar", exact: true }).click();
  expect((await downloadEvent).suggestedFilename()).toBe(
    "arquivo-ficticio.txt",
  );
  await page.screenshot({
    path: `${evidence}/02-dossie-desktop.png`,
    fullPage: true,
  });
  await page
    .getByRole("link", { name: "Solicitações e respostas", exact: true })
    .click();
  await page
    .locator("summary")
    .filter({ hasText: "Nova solicitação de informação" })
    .click();
  await page
    .getByLabel("Assunto da solicitação")
    .fill("Retorno fictício da unidade");
  await page
    .getByLabel("Conteúdo")
    .fill("Solicitação sintética para demonstrar vínculo com a resposta.");
  await page
    .getByLabel("Destinatário · setor / campus")
    .selectOption({ index: 1 });
  await page.getByRole("button", { name: "Salvar solicitação" }).click();
  await page.getByRole("link", { name: /Retorno fictício da unidade/ }).click();
  await page
    .getByLabel("Assunto da resposta")
    .fill("Resposta fictícia recebida");
  await page
    .getByLabel("Resumo / conteúdo fictício")
    .fill("Informações sintéticas recebidas da unidade de demonstração.");
  await page
    .getByRole("button", { name: "Registrar resposta", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: /Resposta registrada/ }),
  ).toBeVisible();
  await page.screenshot({
    path: `${evidence}/03-solicitacao-resposta.png`,
    fullPage: true,
  });
  await page.goto(demandUrl + "?aba=fluxo");
  await page
    .locator("summary")
    .filter({ hasText: "Registrar etapa do fluxo jurídico" })
    .click();
  const flowStages = [
    ["PROCURADORIA", "Encaminhamento à Procuradoria"],
    ["MANIFESTACAO", "Manifestação do Procurador"],
    ["REITORIA", "Encaminhamento à Reitoria"],
    ["ASSINATURA", "Situação da assinatura"],
  ] as const;
  const timeline = page.locator(".timeline li strong");
  const submitStage = page.getByRole("button", {
    name: "Registrar etapa manual",
    exact: true,
  });
  for (const [index, [stage]] of flowStages.entries()) {
    await expect(submitStage).toBeEnabled();
    await page
      .getByRole("combobox", { name: "Etapa", exact: true })
      .selectOption(stage);
    await page
      .getByLabel("Destinatário / participante fictício")
      .fill("Participante fictício de demonstração");
    await page
      .getByLabel("Observações / manifestação recebida")
      .fill("Etapa fictícia registrada manualmente pelo teste.");
    if (stage === "ASSINATURA")
      await page.getByLabel("Situação da assinatura").selectOption("ASSINADA");
    await submitStage.click();
    await expect(timeline).toHaveText(
      flowStages.slice(0, index + 1).map(([, label]) => label),
    );
  }
  await expect(
    page.locator(".timeline li").last().getByText("ASSINADA", { exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: `${evidence}/05-fluxo-juridico.png`,
    fullPage: true,
  });
  await page.goto(demandUrl + "?aba=pareceres");
  await page
    .locator("summary")
    .filter({ hasText: "Cadastrar parecer" })
    .click();
  await page
    .getByLabel("Assunto do parecer")
    .fill("Parecer fictício do navegador");
  await page
    .getByLabel("Autor / remetente fictício")
    .fill("Autor de demonstração");
  await page.getByLabel("Tipo de processo").fill("Teste acadêmico");
  await page.getByLabel("Palavras-chave").fill("navegador, sintético");
  await page
    .getByLabel("Resumo fictício")
    .fill("Resumo sem conteúdo jurídico real.");
  await page
    .getByRole("button", { name: "Cadastrar parecer", exact: true })
    .click();
  await page.goto("/pareceres");
  await page
    .getByLabel("Pesquisar por assunto ou palavra-chave")
    .fill("navegador");
  await expect(
    page.getByRole("link", { name: /Parecer fictício do navegador/ }),
  ).toBeVisible();
  await page.screenshot({
    path: `${evidence}/04-pareceres.png`,
    fullPage: true,
  });
  await page.goto(demandUrl + "?aba=historico");
  await expect(
    page.getByText("Prazo prorrogado", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Resposta recebida", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Documento anexado", { exact: true }),
  ).toBeVisible();
  await page.goto("/demandas?q=navegador");
  await expect(page.getByRole("link", { name: /DMD-.*editada/ })).toBeVisible();
  await page.screenshot({
    path: `${evidence}/06-demandas-filtradas.png`,
    fullPage: true,
  });
  expect(errors).toEqual([]);
});
test("Mobile: navegação, ausência de transbordamento, filtros e telas vazias", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Painel de acompanhamento" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `${evidence}/07-painel-mobile.png`,
    fullPage: true,
  });
  await page.getByRole("button", { name: "Abrir navegação" }).click();
  await page.getByRole("link", { name: "Demandas", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Demandas", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Buscar demanda").fill("nenhum-registro-deste-teste");
  await page.getByRole("button", { name: "Aplicar filtros" }).click();
  await expect(
    page.getByText("Nenhuma demanda corresponde aos filtros."),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `${evidence}/08-demandas-mobile-vazio.png`,
    fullPage: true,
  });
  for (const route of [
    "/solicitacoes",
    "/fluxo",
    "/pareceres",
    "/historico",
  ]) {
    await page.goto(route);
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});
test("API: validação, integridade, indisponibilidade e recuperação visual", async ({
  page,
  request,
}) => {
  const bad = await request.post("/api/acoes", {
    data: { action: "demand", data: {} },
  });
  expect(bad.status()).toBe(400);
  const missing = await request.get("/api/documentos/99999999");
  expect(missing.status()).toBe(404);
  const origin = await request.post("/api/acoes", {
    headers: { origin: "https://exemplo-invalido.test" },
    data: { action: "demand", data: {} },
  });
  expect(origin.status()).toBe(403);
  await page.route("**/api/dados", (route) =>
    route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ error: "Falha temporária de teste." }),
    }),
  );
  await page.goto("/");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Falha temporária de teste",
  );
  await page.unroute("**/api/dados");
  await page.getByRole("button", { name: "Tentar novamente" }).click();
  await expect(
    page.getByRole("heading", { name: "Painel de acompanhamento" }),
  ).toBeVisible();
});
test("Teclado: atalho de conteúdo, labels e foco nos formulários", async ({
  page,
}) => {
  await page.goto("/demandas/nova");
  await expect(
    page.getByRole("heading", { name: "Nova demanda", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Ir para o conteúdo" }),
  ).toBeFocused();
  await page.getByRole("textbox", { name: "Assunto", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("textbox", { name: "Descrição", exact: true }),
  ).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demandas/nova");
  await expect(
    page.getByRole("heading", { name: "Nova demanda", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Ir para o conteúdo" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Abrir navegação" }),
  ).toBeFocused();
});
