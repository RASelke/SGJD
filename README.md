# SGDJ — Sistema de Gestão de Demandas Jurídicas

Protótipo acadêmico funcional com interface em português brasileiro, SQLite, anexos locais e dados fictícios. Acesso direto como **Usuário de demonstração — Assessoria Jurídica**, sem senha.

## Instalar e executar

Pré-requisitos: Node.js 22.16 ou superior compatível, npm e navegador moderno. Internet é necessária para instalação dos pacotes; a demonstração instalada funciona localmente.

Na raiz do projeto:

Windows (PowerShell):

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd ci --include=optional
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run dev
```

Linux/macOS (bash):

```bash
test -f .env || cp .env.example .env
npm ci --include=optional
npm run db:migrate
npm run db:seed
npm run dev
```

Abrir **http://127.0.0.1:3000**. Preserve `.env` se já existir (sem `.env`, o padrão `file:../storage/sgdj.db` é usado). Não são necessárias credenciais institucionais.

Para reensaiar a demonstração do zero, encerre o servidor e execute `npm.cmd run db:reset` no PowerShell ou `npm run db:reset` no bash. O comando descarta o banco e os anexos configurados, reaplica as migrações e carrega os dados sintéticos. O banco e o diretório de anexos precisam estar em caminhos distintos dentro de `storage/`.

Para executar a versão compilada:

```bash
npm run build
npm start
```

## Funcionalidades

- Painel com indicadores calculados, distribuição por etapa, prazos e pendências acionáveis.
- Demandas com código único, busca/filtros, cadastro, edição, conclusão, cancelamento e arquivamento com histórico.
- Prazos corridos/úteis, feriados configuráveis, alertas e prorrogações versionadas.
- Upload privado, metadados, abrir/baixar e vínculo com demanda, solicitação ou resposta.
- Solicitações para contatos fictícios, resposta vinculada à origem e atualização da pendência.
- Fluxo manual Procuradoria → manifestação → Reitoria → assinatura externa.
- Parecer como resposta do tipo PARECER, com assunto, palavras-chave, tipo e documentos.
- Histórico somente leitura com filtros por evento, data e autor.

## Configuração e persistência

| Variável | Padrão | Uso |
| --- | --- | --- |
| `DATABASE_URL` | `file:../storage/sgdj.db` | SQLite; caminho relativo a `prisma/` |
| `UPLOAD_DIR` | `storage/uploads` | Diretório privado relativo à raiz |
| `HOLIDAYS` | vazio | Datas YYYY-MM-DD separadas por vírgula; sem calendário oficial presumido |
| `ALERT_DAYS` | `3` | Janela de alerta em dias corridos |
| `MAX_UPLOAD_MB` | `10` | Limite provisório por arquivo |
| `UPLOAD_EXTENSIONS` | `pdf,txt,png,jpg,jpeg,docx,xlsx` | Extensões provisórias |

`db:migrate`, `db:seed` e `db:reset` aceitam `.env` opcional. Variáveis já definidas no terminal têm prioridade. `db:migrate` prepara o arquivo SQLite sem truncá-lo e aplica migrações versionadas. Depois de preparado o arquivo, `npx prisma migrate deploy` também aplica essas migrações.

Seed transacional e idempotente: oito demandas em diferentes estados, duas solicitações, três pareceres e oito documentos sintéticos. Datas próximas/atrasadas são relativas à **primeira carga**. Reexecutar preserva registros. Para nova carga relativa, configure outro banco e outro diretório de uploads sem remover o banco anterior.

Banco, uploads, `.env`, caches e relatórios temporários não são versionados. Para reiniciar a demonstração use `npm run db:reset` (descarta os registros locais). Mudanças de calendário não reescrevem prazos anteriores.

## Validação

PowerShell

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

Bash

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Vitest usa SQLite e uploads temporários. Playwright inicia a versão compilada na porta **3100**, com outro banco/diretório temporários. Não modifica a demonstração da porta 3000. Execute `build` antes do E2E e mantenha 3100 livre.

Playwright grava capturas de falha e evidências do E2E em `test-results/` (não versionado). Instale o navegador uma vez com `npx playwright install chromium`.

No Windows, para usar o Microsoft Edge já instalado, defina `$env:SGDJ_BROWSER_CHANNEL = 'msedge'` antes de rodar `npm.cmd run test:e2e`.

Em instalação comum os comandos não exigem acesso administrativo. O lockfile fixa as versões verificadas. A opção `--include=optional` instala o binário nativo do Rolldown correspondente à plataforma.

Com o servidor aberto, `npm run evidencias` gera novamente as oito capturas em `docs/evidencias/` com os registros da demonstração.

## Estrutura e entrega

| Caminho | Responsabilidade |
| --- | --- |
| `app/` | Rotas Next.js, APIs, layout e estilos |
| `components/` | Interface e formulários por módulo |
| `lib/domain.ts` | Datas, alertas e etapas |
| `lib/validation.ts` | Schemas cliente/servidor |
| `lib/services.ts` | Regras e transações com auditoria |
| `lib/files.ts` | Upload e recuperação por ID |
| `prisma/` | Modelo, migrações e seed |
| `tests/` | Regras, integração SQLite e navegador |

- [Roteiro de demonstração de 8–12 minutos](docs/ROTEIRO_DE_DEMONSTRACAO.md)
- [Documento consolidado de requisitos](referencias/Documentacao_Final_Completa.docx)
- [Matriz RU × RS](referencias/Matriz_Requisitos_RU_RS.xlsx)
- [Diagrama UML de classes](referencias/Diagrama_Classes_SGDJ.svg)
- [Rastreabilidade da implementação](docs/IMPLEMENTACAO_RASTREABILIDADE.md)
- [Validação executada](docs/VALIDACAO_EXECUTADA.md)
- [Evidências visuais](docs/evidencias/)
- [Decisões e divergências](docs/DECISOES_TECNICAS.md)
- [Limitações](docs/LIMITACOES_DO_PROTOTIPO.md)

<<<<<<< Updated upstream
Integrações de e-mail, SIGAA e assinatura são manuais. RS31 está previsto para uma versão futura. Sem autenticação institucional ou decisão jurídica. Não homologado para uso real. Referências acadêmicas originais foram preservadas.
=======
<<<<<<< Updated upstream
Integrações de e-mail, SIGAA e assinatura são manuais; RS31 é futuro. Sem autenticação institucional, decisão jurídica ou escolha automática de vencedor. Não homologado para uso real. Referências acadêmicas originais foram preservadas.
=======
Integrações de e-mail, SIGAA e assinatura são manuais. RS31 está previsto para uma versão futura. Sem autenticação institucional ou decisão jurídica. Não homologado para uso real.
>>>>>>> Stashed changes
>>>>>>> Stashed changes
