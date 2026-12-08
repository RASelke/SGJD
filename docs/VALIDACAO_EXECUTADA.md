# Validação executada do SGDJ

Verificações realizadas em 08/12/2026 no Windows PowerShell, com Node.js 22.16.0, npm 10.9.2, Next.js 16.5.1 e Microsoft Edge (Chromium).

| Verificação | Resultado |
| --- | --- |
| `npm.cmd ci --include=optional` | Instalação completa com o lockfile, 440 pacotes instalados e binário nativo do Rolldown para Windows presente. |
| `npm.cmd run db:migrate` e `npm.cmd run db:reset` | Migração SQLite aplicada. O reset restaurou 8 demandas, 2 solicitações, 3 pareceres e 8 anexos fictícios. A idempotência da carga é verificada no teste de serviço. |
| `npm.cmd run lint` e `npm.cmd run typecheck` | Aprovados com código de saída 0. |
| `npm.cmd test` | 30 testes aprovados em 2 arquivos. A execução levou 3,67 s. |
| `npm.cmd run build` | Build de produção aprovado com compilação, TypeScript e rotas de API. |
| `npm.cmd run test:e2e` | 5 testes aprovados no Edge em 16,2 s. O Playwright serviu o build de produção na porta 3100 com banco e anexos temporários. |
| `npm.cmd start` e reinício na porta 3000 | O conjunto de demandas, contatos, 40 eventos e indicadores manteve o mesmo SHA-256 antes e depois do reinício. Os 8 anexos baixados por HTTP foram comparados byte a byte com os arquivos locais nas duas execuções. |
| `npm.cmd run evidencias` | Oito capturas geradas a partir do build de produção na porta 3000 e conferidas visualmente em desktop e mobile. |

## Domínio, API e persistência

- `tests/domain.test.ts` cobre calendário corrido/útil, feriados configuráveis, alertas e estados encerrados, origem Outro, rejeição de datas inexistentes e prazos fracionários, situação de assinatura e parâmetros numéricos de configuração.
- `tests/services.test.ts` usa migração e SQLite temporário. Cobre seed idempotente, códigos únicos, cadastro, edição, versões de prazo, vínculos de solicitação/resposta, upload e recuperação de arquivo, bloqueio de vínculo incorreto, sequência jurídica com retornos à Assessoria, pareceres, encerramento, métricas, auditoria e bloqueio de novos documentos ou pareceres em demanda cancelada ou arquivada. A API também é exercitada com corpo inválido, origem externa ou inválida e upload fora do formato esperado.
- As referências T01–T22 e N01–N07 da [rastreabilidade](IMPLEMENTACAO_RASTREABILIDADE.md) identificam os critérios acadêmicos associados. T18–T20 pertencem ao módulo de compras e licitações e ficam fora do recorte atual.

## Navegador

1. Cadastro de contato fictício pelo formulário.
2. Desktop em 1512 × 982. Cadastro e edição de demanda, prazo inicial e prorrogação, upload e download, solicitação e resposta, registro das quatro etapas do fluxo, cadastro e pesquisa de parecer, busca de demanda, histórico e recarga. O cenário verificou ausência de exceções JavaScript da página.
3. Mobile em 390 × 844. Abertura do menu, navegação, filtros, estado vazio e ausência de transbordamento horizontal da página nos módulos principais.
4. API e recuperação visual. Ação com entrada inválida retorna 400, documento ausente retorna 404 e origem externa retorna 403. Uma falha simulada em `/api/dados` aparece na tela e **Tentar novamente** recupera o painel.
5. Teclado. Acesso ao atalho **Ir para o conteúdo**, sequência de foco entre campos e botão do menu mobile acessível.

Na primeira execução, duas asserções de navegador falharam. Uma aguardava uma mensagem de sucesso que permanecia visível entre etapas, e outra esperava 400 para origem externa. O teste passou a aguardar os rótulos ordenados da linha do tempo após cada etapa e a verificar o 403 do serviço. A execução completa seguinte passou.

Uma conferência complementar no Edge verificou os dois atalhos de prazo do painel com contagem correspondente à lista, a busca por tipo e detalhes da origem, a presença única de um anexo de resposta e o aviso de registro manual em Solicitações. A tabela de Demandas coube em 1512 e 1280 px. Em 390 px, a tabela usou rolagem interna e a página manteve sua largura. Escape fechou o menu mobile e devolveu o foco ao botão de abertura. A rota antiga de compras apresentou o estado de página desconhecida.

## Evidências

Capturas de página inteira no banco de demonstração após o reset. Os dados são fictícios.

1. [Painel desktop](evidencias/01-painel-desktop.png)
2. [Dossiê e documento da DMD-0005](evidencias/02-dossie-desktop.png)
3. [Solicitação com resposta vinculada e anexo](evidencias/03-solicitacao-resposta.png)
4. [Banco de pareceres](evidencias/04-pareceres.png)
5. [Linha do tempo jurídica da DMD-0006](evidencias/05-fluxo-juridico.png)
6. [Demandas filtradas pela palavra minuta](evidencias/06-demandas-filtradas.png)
7. [Painel mobile](evidencias/07-painel-mobile.png)
8. [Demandas sem resultados no mobile](evidencias/08-demandas-mobile-vazio.png)

## Limites da verificação

<<<<<<< Updated upstream
A rodada cobriu Edge no Windows. Firefox, Safari, auditoria formal de acessibilidade, carga, recuperação de backup e implantação institucional ficaram fora da execução. Os campos nativos de data podem seguir o idioma do navegador, como `mm/dd/yyyy` nas capturas do Edge. Os avisos do ferramental sobre cores do terminal e um lockfile fora do repositório não impediram a compilação nem a execução. O sandbox exigiu permissão para abrir o navegador e usar as portas locais.
=======
<<<<<<< Updated upstream
Não foram executados testes de carga, auditoria formal de acessibilidade, validação em Firefox/Safari, antivírus ou testes institucionais de autenticação, backup e integrações. Não foi testada implantação externa. O navegador usou o build Linux de compatibilidade baixado pelo Playwright. O ferramental emitiu avisos não impeditivos de cores e de carregador de configuração Vite; não houve falha nos resultados finais.

O sandbox precisou permitir subprocessos, navegador e sockets locais para executar as verificações. `npm run dev` é fornecido para desenvolvimento; o servidor efetivamente usado nos fluxos e na verificação de reinício foi `npm start`, após build.
=======
A rodada cobriu Edge no Windows. Firefox, Safari, auditoria formal de acessibilidade, carga, recuperação de backup e implantação institucional ficaram fora da execução. Os campos nativos de data podem seguir o idioma do navegador, como `mm/dd/yyyy` nas capturas do Edge. Os avisos do ferramental sobre cores do terminal e um lockfile fora do repositório não impediram a compilação nem a execução. O sandbox exigiu permissão para abrir o navegador e usar as portas locais.


## Revisão das referências acadêmicas

- A revisão de 08/12/2026 executou lint, verificação de tipos, build de produção e os 30 testes Vitest com sucesso. A nova execução Playwright não conseguiu iniciar o Edge headless. Os resultados registrados acima pertencem à validação anterior.
- O catálogo do DOCX e o XLSX foram reabertos e comparados. Os dois contêm 74 IDs com as mesmas descrições e 60 vínculos D/R iguais, com RU13 ligado diretamente a RS41. Foram conferidas as Figuras 2 e 9, as sete imagens preservadas e as estruturas XML dos dois arquivos.
- Os diagramas e as áreas editadas do XLSX foram inspecionados visualmente. A paginação final do DOCX não foi verificada porque o ambiente não disponibilizou o executável do LibreOffice.
>>>>>>> Stashed changes
>>>>>>> Stashed changes
