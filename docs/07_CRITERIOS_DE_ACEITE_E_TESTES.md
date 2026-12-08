# Critérios de aceite e roteiro de testes do protótipo

## 1. Objetivo

O protótipo deve ser demonstrável de ponta a ponta. Cada botão principal deve produzir uma ação real e persistida, ou estar explicitamente desabilitado com explicação. Os testes abaixo são critérios de validação acadêmica do protótipo, não certificação de produção.

## 2. Critérios gerais

- Aplicação inicia localmente a partir das instruções do README.
- Interface está em português brasileiro.
- Dados de seed são fictícios e suficientes para demonstrar os módulos.
- Dados criados/alterados permanecem após recarregar a página e reiniciar a aplicação.
- Registros relacionados permanecem vinculados à demanda correta.
- Ações relevantes geram histórico com data/hora e usuário de demonstração.
- Não existem integrações externas simuladas como se fossem reais.
- Não existem botões principais sem comportamento.
- Estados de vazio, erro, sucesso e validação são apresentados claramente.

## 3. Testes funcionais mínimos

| ID | Cenário | Resultado esperado | Requisitos relacionados |
|---|---|---|---|
| T01 | Cadastrar demanda válida | Código único, demanda salva, origem vinculada e evento de histórico criado | RS01–RS03, RS07–RS08, RS40 |
| T02 | Tentar salvar demanda sem dados essenciais | Sistema informa os campos ausentes e não cria registro incompleto | RS01, RS03 |
| T03 | Pesquisar demanda por código/assunto | Lista retorna demandas correspondentes e filtros podem ser limpos | RS06 |
| T04 | Editar demanda | Dados atualizados e histórico registra alteração | RS04, RS14, RS40 |
| T05 | Alterar status/etapa | Estado atualizado, motivo quando aplicável e histórico criado | RS13–RS15, RS40 |
| T06 | Concluir/arquivar demanda | Demanda sai da lista ativa mas continua consultável | RS05, RD07 |
| T07 | Anexar documento | Documento fica associado à demanda, com tipo, data e autor; pode ser aberto/baixado | RS09–RS12, RI03, RD04 |
| T08 | Criar prazo em dias corridos | Data limite calculada/registrada segundo a unidade escolhida | RS17–RS18, RD01 |
| T09 | Criar prazo em dias úteis | Fins de semana são excluídos; feriados só são excluídos conforme calendário configurado | RS18, RD01–RD02 |
| T10 | Prorrogar prazo | Novo prazo criado e prazo anterior continua visível no histórico | RS21, RD03 |
| T11 | Registrar solicitação | Solicitação vinculada à demanda, destinatário e setor/campus registrados | RS22–RS23, RS40, RD04 |
| T12 | Registrar resposta de solicitação | Resposta vinculada à solicitação; datas atualizadas; solicitação marcada concluída/respondida | RS20, RS24–RS25, RD05 |
| T13 | Consultar solicitações pendentes | Lista mostra pendentes e permite abrir a demanda relacionada | RS25 |
| T14 | Alertas de prazo | Demandas/solicitações próximas do vencimento e atrasadas são destacadas com rótulo textual | RS16, RS26 |
| T15 | Registrar encaminhamento/manifestação/assinatura | Etapa e datas atualizadas e histórico registra cada ação. O vínculo com o arquivo assinado permanece pendente. | RS32–RS36, RS40, RD06 |
| T16 | Cadastrar parecer | Parecer fica vinculado à demanda, com assunto, tipo de processo, palavras-chave e documento | RS27–RS28 |
| T17 | Pesquisar parecer | Pesquisa por assunto, palavras-chave e tipo de processo retorna resultados e documentos | RS29–RS30 |
<<<<<<< Updated upstream
| T18–T20 | Compras e licitações | Fora do protótipo | RS37–RS39, RD08–RD09 |
=======
<<<<<<< Updated upstream
| T18 | Cadastrar processo de compra/licitação | Processo, itens, especificações e critérios obrigatórios ficam associados à demanda | RS37, RD08 |
| T19 | Avaliar propostas | Cada requisito é marcado; proposta só é elegível se todos os obrigatórios forem atendidos | RS38, RD08 |
| T20 | Ordenar propostas | Apenas elegíveis entram na lista crescente de preço; as três menores são destacadas apenas quando aplicável | RS39, RD09 |
=======
>>>>>>> Stashed changes
>>>>>>> Stashed changes
| T21 | Visualizar Dashboard | Contadores e gráficos refletem os registros atuais, sem números fixos | RS41 |
| T22 | Conferir histórico | Eventos aparecem em ordem temporal, com autor, ação, data/hora e detalhes | RS14, RS36, RS40, RNF04 |

## 4. Testes não funcionais / de interface

- **N01 — Navegação:** todas as telas principais são alcançáveis pelo menu e pelos links contextuais.
- **N02 — Responsividade:** verificar em desktop e largura mobile; tabelas podem rolar sem quebrar o layout.
- **N03 — Acessibilidade básica:** controles têm rótulos, foco visível, contraste e navegação por teclado.
- **N04 — Feedback:** salvar, erro, vazio e carregamento são estados distintos.
- **N05 — Persistência:** dados permanecem após refresh/restart conforme a arquitetura local.
- **N06 — Arquivos:** download/visualização só acessa arquivo associado; não permitir path arbitrário.
- **N07 — Dados sintéticos:** não há nomes, e-mails, números de processo ou documentos reais.

## 5. Evidências para apresentar ao professor

O agente deve produzir, se o ambiente permitir:

- capturas de tela do Dashboard, lista de demandas, detalhe, solicitação/resposta, banco de pareceres e fluxo jurídico;
- resultado dos testes automatizados;
- roteiro manual de demonstração;
- lista de limitações conhecidas;
- matriz indicando quais RS foram implementados, parcialmente demonstrados ou ficaram fora do protótipo.

Nunca marcar um teste como aprovado sem executá-lo.

## 6. Limites de aceite

O protótipo será aceito para demonstração quando os fluxos principais puderem ser executados com dados fictícios sem perda dos vínculos e quando o histórico e os indicadores refletirem as alterações. Não exige integração institucional nem operação em infraestrutura real.
