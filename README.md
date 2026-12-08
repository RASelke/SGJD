# SGDJ — Sistema de Gestão de Demandas Jurídicas

Protótipo acadêmico funcional com interface em português brasileiro, SQLite, anexos locais e dados fictícios. Acesso direto como **Usuário de demonstração — Assessoria Jurídica**, sem senha.

## Instalar e executar

Pré-requisitos: Node.js 22.16 ou superior compatível, npm e navegador moderno. Internet é necessária para instalação dos pacotes; a demonstração instalada funciona localmente.

Na raiz do projeto:

```bash
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Abrir **http://127.0.0.1:3000**. Preserve `.env` se já existir. Não são necessárias credenciais institucionais.

Neste ambiente Node/npm foram preparados temporariamente em `/tmp`, pois não estavam instalados. Na sessão atual, antes dos comandos npm, use:

```bash
export PATH="/tmp/node-v22.16.0-linux-x64/bin:$PATH"
```

O runtime temporário pode desaparecer após reiniciar o computador. Instale Node.js para uso permanente. As dependências já instaladas estão em `node_modules/`.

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
- Compras com itens, requisitos, fornecedores, propostas, avaliação manual e classificação das elegíveis por preço. Destaque das três menores configurável.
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

`db:migrate` prepara o arquivo SQLite sem truncá-lo e aplica migrações versionadas. Depois de preparado o arquivo, `npx prisma migrate deploy` também aplica essas migrações.

Seed transacional e idempotente: oito demandas em diferentes estados, duas solicitações, três pareceres, oito documentos sintéticos e um processo com quatro propostas, três elegíveis. Datas próximas/atrasadas são relativas à **primeira carga**. Reexecutar preserva registros. Para nova carga relativa, configure outro banco e outro diretório de uploads sem remover o banco anterior.

Banco, uploads, `.env`, caches e relatórios temporários não são versionados. Não apagar `storage/` para reiniciar uma demonstração sem preservar seus registros. Mudanças de calendário não reescrevem prazos anteriores.

## Validação

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Vitest usa SQLite e uploads temporários. Playwright inicia a versão compilada na porta **3100**, com outro banco/diretório temporários. Não modifica a demonstração da porta 3000. Execute `build` antes do E2E e mantenha 3100 livre.

Neste ambiente o navegador está em `/tmp/sgdj-browsers`. Para reutilizá-lo:

```bash
PLAYWRIGHT_BROWSERS_PATH=/tmp/sgdj-browsers npm run test:e2e
```

O sandbox do agente restringe subprocessos/sockets. Build, migração e testes de navegador foram executados com permissão de execução local correspondente. Em instalação comum os comandos não exigem acesso administrativo. `.npmrc` contorna uma falha do resolvedor de peers do npm 10; o lockfile fixa as versões verificadas.

Com o servidor aberto, `npm run evidencias` gera novamente as oito capturas com os registros da demonstração. Neste ambiente, use `PLAYWRIGHT_BROWSERS_PATH=/tmp/sgdj-browsers npm run evidencias`.

## Estrutura e entrega

| Caminho | Responsabilidade |
| --- | --- |
| `app/` | Rotas Next.js, APIs, layout e estilos |
| `components/` | Interface e formulários por módulo |
| `lib/domain.ts` | Datas, alertas, elegibilidade e ranking |
| `lib/validation.ts` | Schemas cliente/servidor |
| `lib/services.ts` | Regras e transações com auditoria |
| `lib/files.ts` | Upload e recuperação por ID |
| `prisma/` | Modelo, migrações e seed |
| `tests/` | Regras, integração SQLite e navegador |

- [Roteiro de demonstração de 8–12 minutos](docs/ROTEIRO_DE_DEMONSTRACAO.md)
- [Rastreabilidade RS01–RS41](docs/IMPLEMENTACAO_RASTREABILIDADE.md)
- [Validação executada](docs/VALIDACAO_EXECUTADA.md)
- [Evidências visuais](docs/evidencias/)
- [Decisões e divergências](docs/DECISOES_TECNICAS.md)
- [Limitações](docs/LIMITACOES_DO_PROTOTIPO.md)

Integrações de e-mail, SIGAA e assinatura são manuais; RS31 é futuro. Sem autenticação institucional, decisão jurídica ou escolha automática de vencedor. Não homologado para uso real. Referências acadêmicas originais foram preservadas.
