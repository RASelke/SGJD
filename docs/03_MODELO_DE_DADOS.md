# Modelo de domínio e dados para o protótipo

## 1. Fonte e natureza do modelo

O arquivo `referencias/Diagrama_Classes_Rascunho.png` é o diagrama preliminar enviado pela equipe. Ele apresenta `Pessoa`, `User`, `Pedido`, `Solicitação`, `Resposta`, `Demanda`, `Documento`, `Alteração` e enumerações. A própria documentação acadêmica lista correções pendentes (associações, tipos, multiplicidades, prazos, pareceres e compras/licitações).

O modelo deste documento é uma **proposta de implementação para o protótipo**, não uma afirmação de que o diagrama de classes foi formalmente aprovado. A implementação deve manter o domínio simples e cobrir os requisitos RS01–RS41.

## 2. Entidades recomendadas

### Pessoa
Representa uma pessoa de contato participante do processo, inclusive destinatário/remetente ou responsável externo.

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

A mesma entidade deve registrar atividades relacionadas a Solicitação, Resposta, Documento, Prazo, Parecer e ProcessoCompra, sempre mantendo referência à demanda principal.

### HistoricoPrazo
Registra prazo inicial e prorrogações sem sobrescrever versões anteriores.

Campos: `id`, `demandaId`, `prazoEmDias`, `unidade` (`CORRIDOS` ou `UTEIS`), `dataBase`, `dataLimite`, `motivo` opcional, `criadoEm`, `criadoPorUsuarioId`, `substituiPrazoId` opcional.

A data limite deve ser calculada conforme RD01/RD02. Feriados devem vir de uma configuração local, inicialmente sem presumir um calendário institucional específico.

### ProcessoCompra
Representa o detalhamento de compra/licitação associado a uma Demanda.

Campos: `id`, `demandaId`, `numeroProcesso` opcional, `descricao`, `exigeDestaqueTresMenores` boolean configurável, `createdAt`.

### ItemCompra
Representa produto ou serviço, quantidade e especificação.

Campos: `id`, `processoCompraId`, `descricao`, `quantidade`, `unidadeMedida` opcional, `especificacao`.

### RequisitoEdital
Representa requisito obrigatório usado na verificação das propostas.

Campos: `id`, `processoCompraId`, `descricao`, `obrigatorio` boolean.

### Fornecedor
Representa empresa/fornecedor que apresentou proposta.

Campos: `id`, `nome`, `identificador` opcional (CNPJ fictício somente em seed; não usar dados reais), `contato` opcional.

### Proposta
Representa uma proposta recebida.

Campos: `id`, `processoCompraId`, `fornecedorId`, `valorTotal`, `dataRecebimento`, `observacoes`, `elegivel` calculado a partir da avaliação dos requisitos.

### AvaliacaoRequisitoProposta
Relaciona proposta e requisito do edital, com `atendido`, `observacao` e `avaliadoPorUsuarioId`. Todas as condições obrigatórias devem estar atendidas para uma proposta ser elegível.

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
- Uma `Demanda` pode possuir zero ou um `ProcessoCompra`.
- Um `ProcessoCompra` possui um ou muitos `ItemCompra`, zero ou muitos `RequisitoEdital` e zero ou muitas `Proposta`.
- Uma `Proposta` pertence a um `Fornecedor` e a um `ProcessoCompra`; possui avaliações por requisito.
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
7. Proposta não elegível não participa da ordenação por preço.
8. A elegibilidade decorre dos critérios obrigatórios registrados, nunca de inferência de IA.
9. Integrações externas não são simuladas como conectadas.
10. Dados de demonstração devem ser fictícios.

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
- Representar propostas, fornecedores, critérios de edital e avaliações para RS37–RS39.
