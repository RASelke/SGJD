# Validação executada — SGDJ

Validação do protótipo em 07 e 08/12/2026, no ambiente Linux disponível ao agente. Não constitui homologação institucional.

| Verificação executada | Resultado final |
| --- | --- |
| Instalação de dependências com lockfile | Concluída; npm exigiu o contorno `legacy-peer-deps` documentado em `.npmrc` |
| `npm run db:migrate` | Migração inicial aplicada; reexecução confirmou ausência de migrações pendentes |
| `npm run db:seed` | Oito demandas e módulos populados; reexecução preservou os registros |
| `npm run lint` | Aprovado, sem erros ou avisos |
| `npm run typecheck` | Aprovado, TypeScript estrito |
| `npm test` | **16 testes aprovados**, 2 arquivos; última execução: 4,30 s |
| `npm run build` | Aprovado; Next.js 16.5.1, compilação de produção e rotas de API |
| `npm run test:e2e` | **5 testes aprovados**, Chromium; última execução: 27,1 s |
| `npm start` | Servidor respondeu na porta 3000; parada e reinício reais executados |
| Persistência após reinício | As 8 demandas, os 59 eventos e os indicadores permaneceram iguais |
| Recuperação de documentos após reinício | 8/8 anexos recuperados por HTTP e comparados com o conteúdo local por SHA-256 |
| Instalação reproduzível | `npm ci --ignore-scripts --dry-run` verificou consistência do lockfile; não foi uma reinstalação completa |
| `npm run evidencias` | Oito capturas da demonstração local geradas em desktop e mobile |
| Auditoria de dependências na instalação corrigida | npm informou zero vulnerabilidades naquele momento; não é garantia futura |

## Testes de domínio e integração

`tests/domain.test.ts` executou sete cenários: dias corridos; dias úteis com fins de semana/feriados configurados; limites dos alertas e demandas encerradas; ausência/incompletude de critérios; ordenação apenas das elegíveis com desempate estável; validação de origem Outro/datas; rejeição de preços inválidos e prazo fracionário.

`tests/services.test.ts` executou nove cenários usando migrações e SQLite real isolado: seed idempotente; cadastro/edição/códigos/auditoria; prorrogação e gatilhos de imutabilidade; solicitação/resposta com vínculo e prevenção de sobrescrita; arquivo persistido/recuperado e rejeições de formato/vínculo; sequência do fluxo jurídico; parecer como resposta; compra/itens/requisitos/propostas/avaliações; encerramento/arquivamento/indicadores/preservação após reconectar o banco.

Os cenários abrangem T01, T02, T04–T12 e T15–T22 do catálogo acadêmico; T03/T13/T14 também têm evidência de navegador e/ou regras de domínio. A tabela de rastreabilidade aponta os serviços e telas correspondentes a cada RS.

## Testes de navegador

Executados em `tests/browser/flows.spec.ts`, contra build de produção e banco temporário:

1. Cadastro de contato fictício e processo de compra pelos formulários: demanda de origem, item, requisito obrigatório, proposta, avaliação e ativação/desativação do destaque.
2. Desktop 1512 × 982: cadastro e edição de demanda, prazo e prorrogação, upload/download, solicitação/resposta, quatro etapas do fluxo jurídico, cadastro/pesquisa de parecer, alteração da elegibilidade e ranking, filtros, histórico e persistência por recarga. Nenhum erro JavaScript de página foi capturado nesse fluxo.
3. Mobile 390 × 844: menu, navegação pelos sete módulos, filtros, estado vazio e ausência de transbordamento horizontal do documento. As tabelas mantêm rolagem interna.
4. API e erro visual: entrada inválida retorna 400, documento inexistente retorna 404, origem externa de POST é recusada, falha de carregamento é apresentada e a ação Tentar novamente recupera o painel.
5. Teclado: acesso ao atalho Ir para o conteúdo e foco sequencial entre Assunto e Descrição; o menu mobile fechado não participa da sequência de foco.

Foram corrigidos durante a validação: um transbordamento causado por texto de acessibilidade posicionado fora da tabela e uma espera indevida ao trocar de rota. O shell e o estado agora ficam no layout persistente. Seletores ambíguos dos testes também foram corrigidos; as execuções iniciais com falha não são tratadas como aprovação.

## Evidências

Os testes capturam seus fluxos sintéticos em banco temporário. Ao final, as oito imagens de entrega foram renovadas por `npm run evidencias`, em consulta somente leitura à demonstração local. Elas exibem os oito registros iniciais e a classificação original, com Fornecedor Delta fora do ranking.

- [Painel desktop](evidencias/01-painel-desktop.png)
- [Dossiê e documento](evidencias/02-dossie-desktop.png)
- [Solicitação e resposta](evidencias/03-solicitacao-resposta.png)
- [Banco de pareceres](evidencias/04-pareceres.png)
- [Compras e classificação](evidencias/05-compras-classificacao.png)
- [Demandas filtradas](evidencias/06-demandas-filtradas.png)
- [Painel mobile](evidencias/07-painel-mobile.png)
- [Estado vazio mobile](evidencias/08-demandas-mobile-vazio.png)

## Limites da verificação

Não foram executados testes de carga, auditoria formal de acessibilidade, validação em Firefox/Safari, antivírus ou testes institucionais de autenticação, backup e integrações. Não foi testada implantação externa. O navegador usou o build Linux de compatibilidade baixado pelo Playwright. O ferramental emitiu avisos não impeditivos de cores e de carregador de configuração Vite; não houve falha nos resultados finais.

O sandbox precisou permitir subprocessos, navegador e sockets locais para executar as verificações. `npm run dev` é fornecido para desenvolvimento; o servidor efetivamente usado nos fluxos e na verificação de reinício foi `npm start`, após build.
