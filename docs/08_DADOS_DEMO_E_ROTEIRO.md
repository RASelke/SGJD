# Dados fictícios e roteiro de demonstração

## 1. Regras para os dados de demonstração

- Usar somente dados fictícios.
- Não copiar nomes de servidores, unidades, clientes, partes de processos ou documentos jurídicos reais.
- Usar descrições genéricas e neutras, sem conteúdo jurídico sensível.
- O seed deve ser idempotente: executar duas vezes não deve duplicar os registros.
- Criar cenários com diferentes etapas, prazos, solicitações e resultados para tornar o protótipo fácil de demonstrar.

## 2. Conjunto inicial recomendado

Criar pelo menos:

### Demandas

1. **DMD-0001 — Análise de minuta de contrato de serviços**: em Assessoria, com prazo próximo do vencimento, origem E-mail.
2. **DMD-0002 — Consulta administrativa de unidade acadêmica**: aguardando manifestação da Procuradoria, origem SIGAA, com uma solicitação pendente.
3. **DMD-0003 — Processo de aquisição de equipamentos**: demanda de compras/licitações com itens, requisitos e pelo menos quatro propostas de demonstração.
4. **DMD-0004 — Orientação administrativa concluída**: concluída e disponível para consulta histórica, com um parecer vinculado.
5. **DMD-0005 — Solicitação com resposta recebida**: demanda com solicitação concluída e resposta/documento anexado.

Os códigos, assuntos e descrições são ilustrativos. Não inserir conteúdo jurídico específico ou parecer real.

### Solicitações

- Uma pendente, com destinatário “Setor de Compras — Campus Demonstração”, prazo configurado e vinculada a DMD-0002.
- Uma concluída/respondida, com resposta fictícia e documento demonstrativo, vinculada a DMD-0005.

### Fluxo jurídico

Para uma das demandas, registrar encaminhamento fictício à Procuradoria e manifestação fictícia recebida. Para outra, demonstrar etapa de Reitoria com assinatura registrada manualmente como realizada externamente.

### Pareceres

Criar dois ou três pareceres fictícios, vinculados a demandas, com assunto, palavras-chave, tipo de processo e documento de exemplo. A pesquisa deve encontrar resultados por assunto e palavra-chave.

### Compras/licitações

Para DMD-0003:
- cadastrar processo fictício;
- cadastrar pelo menos um item;
- cadastrar três ou quatro requisitos obrigatórios;
- cadastrar quatro propostas com valores variados;
- configurar ao menos uma proposta como não elegível (um requisito obrigatório não atendido);
- deixar pelo menos três propostas elegíveis para demonstrar a ordenação e o destaque opcional das três menores.

Os nomes de fornecedores devem ser genéricos, como “Fornecedor Alfa”, “Fornecedor Beta”, “Fornecedor Gama” e “Fornecedor Delta”. Não utilizar CNPJ real.

## 3. Dados relativos a prazos

Para que o Dashboard sempre mostre casos próximos do vencimento e atrasados, criar datas relativas ao dia de execução do seed, em vez de datas fixas antigas:

- uma demanda com vencimento em poucos dias;
- uma demanda vencida e ainda em acompanhamento;
- uma demanda sem prazo, se o fluxo permitir;
- uma solicitação pendente com prazo futuro.

Usar uma função de data central e documentar que as datas relativas são apenas para demonstração. Não assumir feriados oficiais.

## 4. Roteiro de demonstração sugerido (8–12 minutos)

1. **Painel:** mostrar os indicadores calculados e abrir uma demanda próxima do vencimento.
2. **Cadastro:** criar uma demanda simples, escolher origem e salvar; mostrar o código único e o evento no histórico.
3. **Dossiê:** anexar documento fictício e abri-lo pelo detalhe da demanda.
4. **Prazo:** registrar uma prorrogação e mostrar que o prazo anterior foi preservado.
5. **Solicitação:** cadastrar uma solicitação de informação para um setor/campus de demonstração; depois registrar uma resposta fictícia e mostrar a vinculação.
6. **Fluxo jurídico:** registrar encaminhamento para Procuradoria e manifestação recebida; registrar etapa de Reitoria/assinatura manual.
7. **Pareceres:** cadastrar ou pesquisar um parecer por assunto/palavra-chave e abrir o documento.
8. **Compras/licitações:** mostrar critérios obrigatórios, marcar uma proposta como não elegível, ordenar somente as elegíveis e destacar as três menores quando configurado.
9. **Histórico:** retornar à demanda e mostrar a sequência de eventos criada durante a demonstração.

## 5. Preparação antes de apresentar

- Executar seed e conferir contadores.
- Verificar que todos os botões usados no roteiro funcionam.
- Deixar o usuário de demonstração disponível sem credenciais institucionais.
- Garantir que anexos de exemplo abrem.
- Não depender de internet para a demonstração local.
