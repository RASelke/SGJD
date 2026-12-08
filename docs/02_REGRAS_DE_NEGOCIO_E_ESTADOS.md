# Regras de negócio, estados e comportamentos

Este arquivo transforma as regras de domínio RD01–RD09 em instruções operacionais para o protótipo. Os requisitos originais estão em `01_REQUISITOS_COMPLETOS.md` e no DOCX de referência.

## 1. Demandas

- Toda demanda deve receber identificador único gerado pelo sistema (RS02).
- Uma demanda mantém seus dados descritivos, origem, data de recebimento, status/etapa, prazo, documentos, solicitações/respostas, pareceres e histórico.
- A demanda pode ser editada enquanto estiver em acompanhamento (RS04). Alterações relevantes devem criar registro de histórico.
- Concluir ou arquivar não significa apagar: a demanda e seu dossiê devem continuar consultáveis (RS05, RD07).
- O protótipo não deve oferecer exclusão física de demandas.

### Estados e etapas

O rascunho de classes apresenta `ASSESSORIA`, `PROCURADORIA/AGUARDANDO_RESPOSTA`, `REITORIA/AGUARDANDO_ASSINATURA`, `ATRASADA` e `CANCELADA`. O requisito RS05 também exige conclusão e arquivamento. Para o protótipo, adotar a seguinte interpretação explícita:

- `ASSESSORIA`: demanda em tratamento pela Assessoria Jurídica.
- `PROCURADORIA_AGUARDANDO_RESPOSTA`: documentação encaminhada à Procuradoria e aguardando manifestação/resposta.
- `REITORIA_AGUARDANDO_ASSINATURA`: encaminhada à Reitoria e aguardando a etapa de assinatura.
- `CONCLUIDA`: atendimento finalizado, mantido para consulta.
- `CANCELADA`: demanda cancelada, com motivo e histórico.
- `ARQUIVADA`: demanda retirada do acompanhamento ativo, preservada para consulta.
- **Atrasada:** condição calculada a partir do prazo e da situação da demanda, apresentada como alerta/indicador. Não substituir o estado/etapa institucional por `ATRASADA`, pois uma demanda pode estar na Procuradoria e simultaneamente atrasada.

A lista acima é uma decisão de modelagem para o protótipo, derivada de RS05 e do desenho preliminar. Manter as opções de estado centralizadas para que a equipe possa ajustá-las facilmente.

## 2. Origem da demanda

O enum preliminar `TipoPedido` contém canais de recebimento. No protótipo, tratar como **Canal de Origem**:

- E-mail
- Mensagem
- Presencial
- SIGAA
- Correio
- Outro

Permitir detalhe textual opcional (assunto do e-mail, identificador SIGAA, referência ou observação) conforme RS08. Não realizar importação automática de e-mails ou SIGAA.

## 3. Prazos

- Registrar data de recebimento (RS17).
- Registrar a quantidade/unidade de prazo e a data limite aplicável (RS18).
- A unidade de contagem deve poder distinguir dias corridos e dias úteis (RD01).
- Quando dias úteis forem aplicáveis, fins de semana não entram na contagem; feriados devem ser excluídos quando estiverem cadastrados no calendário utilizado. A abrangência dos feriados (nacionais, estaduais, municipais ou institucionais) ainda não foi confirmada.
- A regra de 10 dias úteis vale somente para os tipos de demanda que a equipe/usuário indicar como aplicáveis (RD02). Não impor 10 dias úteis a todas as demandas.
- Registrar prorrogações/renovações como novos eventos/versões de prazo; nunca sobrescrever o prazo anterior (RS21, RD03).
- Alertas de proximidade de vencimento e atraso devem usar os dados de prazo e um limiar configurável no protótipo. Não apresentar o limiar como regra institucional confirmada.

## 4. Solicitações de informação e respostas

- Uma solicitação pertence a uma demanda (RS22, RD04).
- Registrar conteúdo, destinatário, setor/campus e datas de envio/recebimento da resposta (RS20, RS23).
- O destinatário e o responsável podem ser pessoas ou referências a setor/campus. O protótipo pode permitir selecionar/criar um contato com nome, instituição e campus.
- Solicitações devem possuir status: `PENDENTE`, `CONCLUIDA` e `ARQUIVADA`, alinhados ao enum preliminar. Na interface, `CONCLUIDA` pode ser apresentado como “Respondida/concluída” quando houver resposta vinculada.
- Uma resposta recebida deve estar vinculada à solicitação que a originou (RS24, RD05).
- Não marcar solicitação como concluída/respondida sem registrar a resposta ou uma justificativa explícita.
- O sistema deve listar solicitações pendentes e respondidas e alertar as próximas do vencimento (RS25–RS26).

## 5. Documentos e dossiê

- Todo documento anexado deve ficar vinculado à demanda correta (RS09–RS12, RD04).
- Registrar nome original, tipo, data/hora de inclusão, pessoa/usuário que anexou e referência ao arquivo armazenado.
- Permitir visualizar metadados e baixar/abrir o arquivo.
- O documento pode também ser relacionado a uma solicitação, resposta ou parecer, sem perder sua associação à demanda principal.
- Formatos e tamanho máximo ainda não foram definidos. Usar uma lista e limite configuráveis para o protótipo e documentar que são defaults provisórios.

## 6. Histórico e auditoria

Registrar, no mínimo:

- data e hora;
- usuário responsável pela ação (no protótipo, usuário de demonstração da Assessoria Jurídica);
- tipo de ação/evento;
- entidade/registro afetado;
- descrição e, quando aplicável, campo alterado, valor anterior, novo valor e motivo.

Eventos típicos: criação/edição de demanda, alteração de status, inclusão de documento, criação de solicitação, registro de resposta, encaminhamento, manifestação, mudança de assinatura, ajuste/prorrogação de prazo, cadastro de parecer, avaliação de proposta e arquivamento. Histórico é append-only no protótipo: não criar edição/exclusão de eventos (RS14, RS40, RNF03/RNF04).

## 7. Fluxo Assessoria–Procuradoria–Reitoria

A regra de domínio RD06 indica o fluxo, quando aplicável:

1. Assessoria Jurídica registra o encaminhamento da documentação à Procuradoria.
2. A Assessoria registra data e manifestação/resposta do Procurador.
3. Após essa etapa, a Assessoria registra o encaminhamento à Reitoria.
4. A Assessoria registra data e situação da assinatura do Reitor, mesmo que a assinatura tenha ocorrido fora do sistema.
5. Cada etapa gera evento no histórico (RS32–RS36).

O protótipo é um registrador do fluxo. Não enviar documentos automaticamente aos participantes nem afirmar que eles realizaram ações dentro do sistema.

## 8. Pareceres

- Permitir cadastrar e armazenar pareceres vinculados a uma demanda (RS27–RS28).
- Permitir assunto, palavras-chave e tipo de processo para pesquisa (RS29).
- Permitir abrir o registro e seus documentos (RS30).
- O desenho preliminar inclui `PARECER` em `TipoResposta`, enquanto a seção de revisão pede decidir entre classe própria e especialização de Resposta. Para o protótipo, adotar uma decisão simples: **parecer é um tipo de resposta/manifestação**, identificado por `tipo = PARECER`, com metadados adicionais de pesquisa (assunto, palavras-chave e tipo de processo). Evitar duplicar conteúdo em duas entidades.
- RS31 (pareceres semelhantes) é futuro e não deve ser implementado.

## 9. Compras e licitações

- Uma demanda de compra/licitação deve armazenar produto/serviço, quantidade, especificações e requisitos obrigatórios (RS37).
- Registrar propostas e seus fornecedores, preços e respostas aos requisitos obrigatórios (RS38).
- Uma proposta só é elegível quando todos os requisitos obrigatórios aplicáveis estiverem marcados como atendidos. A equipe/usuário deve registrar a avaliação; não usar IA para avaliar documentos nem inferir atendimento.
- Ordenar por preço apenas as propostas elegíveis (RS39, RD08).
- Quando o processo exigir contato sequencial, destacar as três propostas elegíveis de menor preço para apoio ao responsável (RD09). Não selecionar vencedor, adjudicar, contratar ou enviar contatos automaticamente.

## 10. Dashboard

Os indicadores devem ser calculados a partir dos dados persistidos, e não de números fixos. No mínimo, mostrar:

- demandas totais;
- demandas pendentes/em acompanhamento;
- próximas do vencimento;
- atrasadas;
- solicitações aguardando resposta;
- demandas por etapa/status (RS41).

Quando não houver registros, mostrar zero e um estado vazio informativo, sem gráficos quebrados.

## 11. Tipo de resposta versus status

No desenho de classes, `CANCELADA` aparece em `TipoResposta`. Para o protótipo, tratar cancelamento como situação/status do registro e não como tipo de conteúdo da resposta. Tipos de resposta: `MANIFESTACAO`, `PARECER`, `DECISAO`, `IMPUGNACAO` e, se necessário, `OUTRA`. Estados do registro devem ser modelados separadamente.
