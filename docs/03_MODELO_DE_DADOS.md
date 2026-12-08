# Modelo de domínio e dados do SGDJ

O [diagrama de classes](../referencias/Diagrama_Classes_SGDJ.svg) representa o modelo conceitual da especificação. A Figura 9 do [documento de requisitos](../referencias/Documentacao_Final_Completa.docx) utiliza o mesmo desenho. A persistência local usa as entidades de [schema.prisma](../prisma/schema.prisma).

## Correspondência com a implementação

<<<<<<< Updated upstream
O modelo deste documento é uma **proposta de implementação para o protótipo**, não uma afirmação de que o diagrama de classes foi formalmente aprovado. A implementação segue o recorte registrado no [mapa de cobertura](10_MAPA_DE_COBERTURA.md).
=======
<<<<<<< Updated upstream
O modelo deste documento é uma **proposta de implementação para o protótipo**, não uma afirmação de que o diagrama de classes foi formalmente aprovado. A implementação deve manter o domínio simples e cobrir os requisitos RS01–RS41.
=======
| Conceito | Persistência e comportamento observados |
| --- | --- |
| `Demanda` | `Demand` mantém o código único, os dados descritivos, o tipo de processo, a data de recebimento e o estado. A atribuição atual (`contactId`) aponta para um `Contact` opcional. O responsável interno como `Usuario` é uma relação conceitual. |
| `OrigemDemanda` | O canal e os detalhes pertencem à demanda e são gravados em `origin` e `originDetails`. O identificador externo pode ser digitado nos detalhes. O campo próprio de identificador faz parte do modelo conceitual. |
| `VersaoPrazo` | `Deadline` grava dias, unidade, data-base, vencimento, motivo e versão anterior. Uma demanda tem zero ou mais versões. A prorrogação cria uma versão a partir do vencimento vigente sem sobrescrever a anterior (RD03). |
| `Solicitacao` | `InformationRequest` pertence a exatamente uma demanda e aponta para um `Contact` obrigatório. Uma demanda pode ter nenhuma ou várias solicitações. `dueOn` é opcional e os alertas de pendência são calculados por `deadlineAlert` (RS26). |
| `RespostaSolicitacao` | `Response` com `requestId` obrigatório na ação de resposta. Há zero ou um retorno principal por solicitação, com a unicidade de `requestId` e a chave composta por demanda. A resposta pode receber anexos de apoio. A ação atual também aceita tipos jurídicos e o Banco de Pareceres inclui qualquer resposta do tipo `PARECER`. |
| `ManifestacaoJuridica` | A especificação agrupa a resposta formal, os metadados de pesquisa e a tramitação por manifestação. O protótipo grava a tramitação por demanda em `Flow`. O retorno da Procuradoria cria uma `Response` do tipo `MANIFESTACAO`. O cadastro no Banco de Pareceres cria uma `Response` do tipo `PARECER` com `keywords` e `processType`. `content` armazena o texto inserido. O fluxo tem data da etapa, destino, observações e situação da assinatura. O documento final é anexado manualmente ao dossiê. A ligação entre a etapa de assinatura e o anexo ainda está pendente. |
| `Documento` | `Document` mantém nome original, nome armazenado, tipo, MIME, tamanho, data e `userId`. Pertence a exatamente uma demanda e pode estar associado também a uma solicitação ou resposta do mesmo dossiê. `isDocumentoAssinado` é um campo conceitual. |
| `Usuario` e `Contato` | `User` representa o operador fictício. `Contact` representa as pessoas, setores ou campi consultados. A autoria do documento e da auditoria usa `User`. |
| `Alteracao` | `Event` grava ação, entidade, identificador, detalhes, data/hora e autor. As ações principais gravam os eventos na mesma transação. O histórico e as versões do prazo são protegidos por gatilhos de imutabilidade. |
>>>>>>> Stashed changes
>>>>>>> Stashed changes

## Estados e valores

- Os canais de origem são `EMAIL`, `MENSAGEM`, `PRESENCIAL`, `SIGAA`, `CORREIO` e `OUTRO`.
- As situações de demanda são `ASSESSORIA`, `PROCURADORIA_AGUARDANDO_RESPOSTA`, `REITORIA_AGUARDANDO_ASSINATURA`, `CONCLUIDA`, `CANCELADA` e `ARQUIVADA`. O alerta de atraso é calculado com base no vencimento e na situação ativa.
- As situações de solicitação são `PENDENTE`, `CONCLUIDA` e `ARQUIVADA`. A situação de assinatura é `AGUARDANDO`, `ASSINADA`, `DEVOLVIDA` ou `CANCELADA`.
- O código usa `UTEIS` e `CORRIDOS` para as unidades `DIAS_UTEIS` e `DIAS_CORRIDOS` do modelo conceitual.
- O código reconhece `MANIFESTACAO`, `PARECER`, `DECISAO`, `IMPUGNACAO` e `OUTRA` como classificações de `Response`. As ações específicas de tramitação e de parecer gravam os tipos `MANIFESTACAO` e `PARECER`.

<<<<<<< Updated upstream
Campos sugeridos: `id`, `nome`, `email` opcional, `instituicao`/`setor`, `campus` opcional, `observacao` opcional.

### Usuario
Representa o usuário que opera o protótipo. Relaciona-se opcionalmente a uma Pessoa. Para a demonstração, haverá um único usuário fictício da Assessoria Jurídica; não implementar gestão institucional de contas/perfis sem validação.

Não armazenar senha em texto puro. Como RNF01/RNF02 são propostos para validação e o protótipo não exige autenticação institucional, pode ser usada uma sessão de demonstração sem credenciais reais.

### Demanda
Representa o caso jurídico e concentra o acompanhamento.

Campos sugeridos: `id`, `codigo` único, `assunto`, `descricao`, `tipoProcesso` ou categoria quando aplicável, `status`, `dataRecebimento`, `responsavelId` opcional, `origemId`, `createdAt`, `updatedAt`, `concluidaEm` opcional, `canceladaEm` opcional, `motivoCancelamento` opcional.

Não duplicar o campo de documento. Documentos devem ser associados por relacionamento.

### OrigemDemanda
Refina a classe `Pedido` do desenho preliminar. Os valores `EMAIL`, `MENSAGEM`, `PRESENCIAL`, `SIGAA`, `CORREIO` e `OUTRO` descrevem canais de recebimento e não necessariamente um “pedido” autônomo.

Campos: `id`, `canal`, `detalhes`, `referenciaExterna` opcional.

### Documento
Representa metadados e caminho seguro do arquivo.

Campos: `id`, `demandaId`, `solicitacaoId` opcional, `respostaId` opcional, `nomeOriginal`, `nomeArmazenado`, `mimeType`, `tamanhoBytes`, `tipoDocumento`, `storagePath`, `adicionadoEm`, `adicionadoPorUsuarioId`.

Corrige o rascunho: `adicionadoPor` deve apontar para Usuario/Pessoa, não ser DateTime. A data/hora é `adicionadoEm`.

### SolicitacaoInformacao
Representa pedido de informação da Assessoria a um setor/campus/pessoa, vinculado a uma Demanda.

Campos: `id`, `demandaId`, `assunto`, `conteudo`, `destinatarioPessoaId` ou dados equivalentes de setor/campus, `responsavelPessoaId` opcional, `status`, `enviadaEm`, `prazoResposta` opcional, `recebidaEm` opcional, `createdAt`, `createdByUsuarioId`.

### Resposta
Representa resposta/manifestações recebidas ou registradas. Deve estar associada à demanda e, quando responder uma solicitação de informação, à solicitação de origem.

Campos: `id`, `demandaId`, `solicitacaoId` opcional, `remetentePessoaId` opcional, `tipo`, `assunto`, `conteudo`/resumo, `dataHora`, `createdByUsuarioId`.

Tipos: `MANIFESTACAO`, `PARECER`, `DECISAO`, `IMPUGNACAO`, `OUTRA`. O estado de cancelamento não deve ser um tipo de resposta.

### Parecer — decisão simplificadora para o protótipo

Para reduzir duplicidade e seguir o desenho original, implementar pareceres como registros de `Resposta` com `tipo = PARECER`, acrescidos de `palavrasChave` e `tipoProcesso` para pesquisa. A UI do Banco de Pareceres deve consultar apenas os registros desse tipo.

Se durante a implementação a equipe já tiver uma tabela/classe Parecer funcional, não duplicar: adaptar o mapeamento e explicar a decisão em `docs/DECISOES_TECNICAS.md`.

### HistoricoEvento (ou Alteracao)
Representa auditoria append-only.

Campos: `id`, `demandaId`, `usuarioId`, `entidadeTipo`, `entidadeId`, `acao`, `descricao`, `campo` opcional, `valorAnterior` opcional, `valorNovo` opcional, `motivo` opcional, `ocorridoEm`.

A mesma entidade deve registrar atividades relacionadas a Solicitação, Resposta, Documento, Prazo, Parecer e Fluxo Jurídico, sempre mantendo referência à demanda principal.

### HistoricoPrazo
Registra prazo inicial e prorrogações sem sobrescrever versões anteriores.

Campos: `id`, `demandaId`, `prazoEmDias`, `unidade` (`CORRIDOS` ou `UTEIS`), `dataBase`, `dataLimite`, `motivo` opcional, `criadoEm`, `criadoPorUsuarioId`, `substituiPrazoId` opcional.

A data limite deve ser calculada conforme RD01/RD02. Feriados devem vir de uma configuração local, inicialmente sem presumir um calendário institucional específico.

## 3. Relacionamentos e multiplicidades conceituais

- Uma `Demanda` possui uma `OrigemDemanda` (ou um conjunto de registros de origem se o agente justificar); a versão simples usa uma origem principal.
- Uma `Demanda` possui zero ou muitos `Documento`.
- Uma `Demanda` possui zero ou muitas `SolicitacaoInformacao`.
- Uma `Demanda` possui zero ou muitas `Resposta`.
- Uma `Demanda` possui zero ou muitos `HistoricoEvento`.
- Uma `Demanda` possui um ou muitos registros de `HistoricoPrazo` quando houver controle de prazo.
- Uma `SolicitacaoInformacao` pertence a uma `Demanda` e possui zero ou uma resposta principal na versão inicial. Se o repositório já suportar respostas múltiplas, manter isso sem perder a rastreabilidade.
- Uma `Resposta` pode referenciar uma `SolicitacaoInformacao` (quando for resposta de uma solicitação) e deve referenciar uma `Demanda`.
- `Documento` pertence a uma demanda e pode ser associado a um registro específico (solicitação/resposta) sem duplicar o arquivo físico.
- `Usuario` é o operador do protótipo; `Pessoa` representa contatos. Não criar login para cada Pessoa.

## 4. Enumerações

### CanalOrigem
`EMAIL`, `MENSAGEM`, `PRESENCIAL`, `SIGAA`, `CORREIO`, `OUTRO`.

### StatusDemanda
`ASSESSORIA`, `PROCURADORIA_AGUARDANDO_RESPOSTA`, `REITORIA_AGUARDANDO_ASSINATURA`, `CONCLUIDA`, `CANCELADA`, `ARQUIVADA`.

A condição de atraso é derivada do prazo e exibida como alerta independente do status.

### StatusSolicitacao
`PENDENTE`, `CONCLUIDA`, `ARQUIVADA`.

### TipoResposta
`MANIFESTACAO`, `PARECER`, `DECISAO`, `IMPUGNACAO`, `OUTRA`.

### UnidadePrazo
`CORRIDOS`, `UTEIS`.

### StatusAssinatura (proposta de implementação)
`AGUARDANDO`, `ASSINADA`, `DEVOLVIDA`, `CANCELADA` — manter configurável se a instituição usar outros estados.

## 5. Invariantes de integridade

1. Nenhuma solicitação pode existir sem demanda associada.
2. Nenhuma resposta de solicitação pode existir sem referência à solicitação que a originou.
3. Nenhum documento pode ficar sem demanda principal.
4. Uma demanda concluída/arquivada continua consultável.
5. Prorrogar um prazo cria novo registro e preserva o anterior.
6. Histórico não pode ser alterado silenciosamente.
7. Integrações externas não são simuladas como conectadas.
8. Dados de demonstração devem ser fictícios.

## 6. Correções expressas do desenho preliminar

- Resolver a relação Pessoa–User; no protótipo manter contatos Pessoa separados do usuário operador.
- Renomear conceitualmente `Pedido` para `OrigemDemanda`, pois seu enum representa canal de recebimento.
- Remover o atributo `documento` duplicado em Demanda.
- Corrigir `Documento.adicionadoPor` para relacionamento com Usuario; a data é `adicionadoEm`.
- Remover duplicidade de `password` em User; de preferência, não implementar senha real no protótipo.
- Separar `TipoResposta` de status; `CANCELADA` não é tipo de resposta.
- Tratar atraso como condição calculada, não como substituto da etapa da demanda.
- Acrescentar estados de conclusão/arquivamento de demanda para atender RS05.
- Adicionar multiplicidades e vínculos explícitos.
- Representar histórico de prorrogações.
<<<<<<< Updated upstream
=======
- Representar propostas, fornecedores, critérios de edital e avaliações para RS37–RS39.
=======
As divergências que afetam a demonstração estão na [rastreabilidade](IMPLEMENTACAO_RASTREABILIDADE.md) e nas [limitações](LIMITACOES_DO_PROTOTIPO.md).
>>>>>>> Stashed changes
>>>>>>> Stashed changes
