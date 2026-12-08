# Mapa de cobertura funcional para implementação

Este mapa ajuda a IA a evitar implementar apenas a tela inicial. Deve ser atualizado durante a construção com caminho de tela, serviço, modelo e teste que atendem a cada requisito.

| Área | Requisitos de sistema | Tela/fluxo mínimo esperado |
|---|---|---|
| Cadastro e consulta de demandas | RS01–RS08 | Lista, cadastro, detalhe, edição, filtros e canal de origem |
| Documentos | RS09–RS12 | Dossiê na demanda, upload, metadados, abrir/baixar |
| Status e acompanhamento | RS13–RS16 | Alteração de etapa, lista por status e alertas |
| Prazos | RS17–RS21 | Data de recebimento, cálculo, responsável, envio/recebimento de solicitação e histórico de prorrogação |
| Solicitações | RS22–RS26 | Cadastro, destinatário, resposta vinculada, pendências e alertas |
| Pareceres | RS27–RS30 | Cadastro, vínculo com demanda/documentos, busca e consulta |
| Similaridade de pareceres | RS31 | Fora do protótipo; apresentar como evolução futura, sem simular busca |
<<<<<<< Updated upstream
| Fluxo institucional | RS32–RS36 | Encaminhamentos, manifestações, assinatura e histórico |
<<<<<<< Updated upstream
| Compras e licitações | RS37–RS39 | Fora do protótipo |
=======
| Compras/licitações | RS37–RS39 | Processo, itens, requisitos, propostas, elegibilidade e ordenação |
=======
| Fluxo institucional | RS32–RS36 | Encaminhamentos, manifestações, registro manual da assinatura e histórico. Vínculo do arquivo assinado com a etapa pendente (RS35) |
>>>>>>> Stashed changes
>>>>>>> Stashed changes
| Histórico/auditoria | RS40 | Registro automático das ações relevantes |
| Dashboard | RS41 | Contadores e distribuição calculados a partir dos dados persistidos |

## Requisitos não funcionais

- `RNF01`, `RNF02`, `RNF03`, `RNF05`, `RNF07`, `RNF08`, `RNF09`: propostos para validação; implementar apenas o nível técnico mínimo adequado ao protótipo e documentar que não constitui garantia de produção.
- `RNF04`: coberto pelo histórico/auditoria.
- `RNF06`: aplicação web executável em navegador moderno.

## Requisitos de domínio

- `RD01–RD03`: regras de prazo, dias úteis/corridos e preservação de prorrogações.
- `RD04–RD05`: vínculos entre demanda, documentos, solicitações e respostas.
- `RD06`: sequência institucional registrada manualmente.
- `RD07`: demandas concluídas disponíveis para histórico.
<<<<<<< Updated upstream
- `RD08–RD09`: fora do protótipo junto com o módulo de compras e licitações.
=======
<<<<<<< Updated upstream
- `RD08–RD09`: somente propostas elegíveis ordenadas por preço; destacar três menores quando aplicável.
=======
>>>>>>> Stashed changes
>>>>>>> Stashed changes

## Interfaces externas

- `RI01`, `RI02`, `RI04`: dependências externas condicionadas; no protótipo, registro manual.
- `RI03`: upload/download de arquivo local com metadados.
- `RI05`: fluxo manual de fallback disponível.
