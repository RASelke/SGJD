import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const evidence = "test-results/evidencias";
test("Cadastro de contato e processo de compra pelos formulários", async ({
  page,
  request,
}) => {
  const snapshot = await (await request.get("/api/dados")).json();
  const created = await (
    await request.post("/api/acoes", {
      data: {
        action: "demand",
        data: {
          subject: "Compra fictícia do navegador",
          description: "Demanda sintética de compra",
          origin: "EMAIL",
          originDetails: "Demonstração",
          receivedOn: snapshot.settings.today,
        },
      },
    })
  ).json();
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
  await page.goto("/compras");
  await page
    .locator("summary")
    .filter({ hasText: "Cadastrar processo de compra" })
    .click();
  await page
    .getByLabel("Demanda de origem")
    .selectOption(String(created.demandId));
  await page
    .getByLabel("Referência fictícia do processo")
    .fill("DEMO-NAVEGADOR");
  await page
    .getByLabel("Descrição do processo")
    .fill("Compra sintética pelo formulário");
  await page.getByLabel("Destacar as três menores").check();
  await page.getByRole("button", { name: "Criar processo" }).click();
  await expect(page).toHaveURL(/\/compras\/\d+/);
  await page.locator("summary").filter({ hasText: "Adicionar item" }).click();
  await page.getByLabel("Produto / serviço").fill("Equipamento fictício");
  await page.getByLabel("Quantidade", { exact: false }).fill("2");
  await page
    .getByLabel("Especificação")
    .fill("Especificação sintética do item");
  await page
    .getByRole("button", { name: "Adicionar item", exact: true })
    .click();
  await expect(
    page.getByRole("cell", { name: "Equipamento fictício", exact: true }),
  ).toBeVisible();
  await page
    .locator("summary")
    .filter({ hasText: "Adicionar requisito" })
    .click();
  await page
    .getByLabel("Descrição do critério")
    .fill("Garantia fictícia obrigatória");
  await page
    .getByRole("button", { name: "Adicionar requisito", exact: true })
    .click();
  await expect(page.locator(".requirements")).toContainText(
    "Garantia fictícia obrigatória",
  );
  await page
    .locator("summary")
    .filter({ hasText: "Cadastrar proposta e fornecedor" })
    .click();
  await page
    .getByLabel("Nome do fornecedor fictício")
    .fill("Fornecedor sintético do navegador");
  await page.getByLabel("Preço total em R$").fill("150");
  await page
    .getByRole("button", { name: "Cadastrar proposta", exact: true })
    .click();
  await expect(
    page.getByRole("cell", { name: /Fornecedor sintético do navegador/ }),
  ).toBeVisible();
  await page
    .locator("summary")
    .filter({ hasText: "Registrar / revisar avaliação manual" })
    .click();
  await page.getByLabel("Proposta a avaliar").selectOption({ index: 1 });
  await page.getByLabel("Requisito do edital").selectOption({ index: 1 });
  await page.getByLabel("Atende ao requisito selecionado").check();
  await page.getByRole("button", { name: "Salvar avaliação manual" }).click();
  await expect(
    page.getByText("Entre as três menores elegíveis", { exact: true }),
  ).toBeVisible();
  await page
    .locator("summary")
    .filter({ hasText: "Configurar destaque das três menores" })
    .click();
  await page.getByLabel("Destacar até três propostas").uncheck();
  await page
    .getByRole("button", { name: "Salvar configuração do processo" })
    .click();
  await expect(
    page.getByRole("cell", { name: "Sem destaque", exact: true }),
  ).toBeVisible();
});
test("Fluxos da Assessoria em desktop: cadastro, dossiê, resposta, fluxo, parecer e classificação", async ({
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
  for (const stage of [
    "PROCURADORIA",
    "MANIFESTACAO",
    "REITORIA",
    "ASSINATURA",
  ]) {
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
    await page.getByRole("button", { name: "Registrar etapa manual" }).click();
    await expect(page.getByRole("status")).toContainText("Etapa registrada");
  }
  await expect(page.locator(".timeline li")).toHaveCount(4);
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
  await page.goto("/compras/1");
  const ranking = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Classificação por preço" }),
  });
  await expect(
    ranking.getByRole("cell", { name: "Fornecedor Beta", exact: true }),
  ).toBeVisible();
  await expect(
    ranking.getByRole("cell", { name: "Fornecedor Delta", exact: true }),
  ).toHaveCount(0);
  await page
    .locator("summary")
    .filter({ hasText: "Registrar / revisar avaliação manual" })
    .click();
  await page
    .getByLabel("Proposta a avaliar")
    .selectOption({ label: "Fornecedor Delta · R$ 15.000,00" });
  await page
    .getByLabel("Requisito do edital")
    .selectOption({ label: "Garantia de 12 meses" });
  await page.getByLabel("Atende ao requisito selecionado").check();
  await page.getByRole("button", { name: "Salvar avaliação manual" }).click();
  await expect(
    ranking.getByRole("cell", { name: "Fornecedor Delta", exact: true }),
  ).toBeVisible();
  await expect(ranking.locator("tbody tr").first()).toContainText(
    "Fornecedor Delta",
  );
  await page.screenshot({
    path: `${evidence}/05-compras-classificacao.png`,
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
    "/compras",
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
  expect(origin.status()).toBe(400);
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
