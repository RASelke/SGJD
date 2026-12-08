# Contexto do produto — SGDJ

## 1. Identificação

**Nome:** Sistema de Gestão de Demandas Jurídicas (SGDJ)  
**Contexto acadêmico:** projeto da disciplina de Engenharia de Software do Instituto Federal Catarinense (IFC), Campus Blumenau.  
**Tipo de solução:** aplicação web para apoiar o trabalho da Assessoria Jurídica.  
**Entrega pretendida neste momento:** protótipo navegável e funcional para demonstração acadêmica.

## 2. Problema que o sistema pretende resolver

As informações relacionadas a demandas jurídicas podem chegar por diferentes canais e originar documentos, solicitações, respostas, encaminhamentos e prazos ao longo do atendimento. Quando esses elementos ficam dispersos, torna-se difícil localizar a situação atual de uma demanda, recuperar documentos e pareceres anteriores, acompanhar responsáveis e prazos e reconstruir o histórico do caso.

O sistema pretende centralizar esses registros e permitir a consulta do ciclo de acompanhamento de cada demanda.

## 3. Objetivo do produto

Oferecer à Assessoria Jurídica um ambiente único para cadastrar e acompanhar demandas, controlar origem/status/prazos, manter dossiês digitais, registrar solicitações de informação e respostas, acompanhar encaminhamentos institucionais, consultar pareceres, analisar propostas de compras/licitações e visualizar indicadores.

## 4. Usuário principal e participantes

### Usuário principal do software

- **Usuário da Assessoria Jurídica:** inicia e executa as operações dentro do sistema. É o ator principal representado nos diagramas de casos de uso.

### Participantes do processo institucional

- **Procuradoria/Procurador:** pode receber documentação e produzir manifestação ou resposta.
- **Reitoria/Reitor:** pode participar de uma etapa de decisão ou assinatura.
- **Setores e campi consultados:** podem receber solicitações de informação e fornecer respostas.

A documentação os apresenta como participantes do processo, não necessariamente como usuários com login. Para o protótipo, não criar portais ou contas próprias para Procurador, Reitor, setores ou campi sem confirmação explícita. A Assessoria registra no sistema as interações recebidas externamente.

## 5. Módulos do produto

1. **Painel (Dashboard):** indicadores de demandas totais, pendentes, próximas do vencimento, atrasadas, solicitações aguardando resposta e distribuição por status.
2. **Demandas:** cadastro, consulta, edição, status, responsável, origem, prazo, documentos e histórico.
3. **Solicitações de informação:** cadastro vinculado à demanda, destinatário, setor/campus, datas, status e resposta relacionada.
4. **Fluxo jurídico:** registro de encaminhamentos, manifestações e situação da assinatura entre Assessoria Jurídica, Procuradoria e Reitoria.
5. **Banco de pareceres:** cadastro, consulta, pesquisa por assunto/palavras-chave/tipo de processo e acesso aos documentos associados.
6. **Compras e licitações:** cadastro de dados do processo, itens, requisitos obrigatórios e propostas; verificação de elegibilidade e ordenação das propostas elegíveis por preço.
7. **Histórico:** registro auditável das operações relevantes.

## 6. Escopo obrigatório para o protótipo

O protótipo deve representar os módulos descritos acima, ainda que com dados sintéticos e integrações manuais. Deve ser possível demonstrar os fluxos principais de ponta a ponta, navegar pelas telas e persistir as alterações durante a execução local.

**Prioridade de demonstração:**

- cadastrar uma demanda com origem e identificador único;
- consultar, filtrar e abrir uma demanda;
- anexar e visualizar documentos;
- registrar prazo e prorrogação sem perder o prazo anterior;
- criar uma solicitação vinculada à demanda, identificar destinatário e registrar resposta;
- registrar encaminhamentos e manifestações no fluxo jurídico;
- cadastrar e pesquisar pareceres;
- cadastrar uma demanda de compras/licitações, inserir critérios e propostas, verificar elegibilidade e ordenar as elegíveis;
- visualizar o dashboard atualizado e o histórico.

## 7. Fora do escopo ou condicionado

- Integração automática com e-mail institucional: depende de mecanismo/API e credenciais institucionais ainda não confirmados.
- Integração automática com SIGAA: depende de disponibilidade de interface de integração.
- Integração com ferramenta de assinatura eletrônica: depende da plataforma institucional e de mecanismo técnico.
- Identificação automática de pareceres/respostas semelhantes (RS31): evolução futura, não implementar nesta versão.
- Implantação em infraestrutura institucional, autenticação institucional real, backup operacional, disponibilidade e segurança de produção: não são objetivos do protótipo acadêmico.
- Decisão jurídica, julgamento de mérito ou escolha automática de vencedor de compra/licitação: não fazem parte do sistema.

Quando uma funcionalidade depender de integração externa, o protótipo deve permitir registrar manualmente os dados necessários e deve informar que a integração automática não está configurada. Não simular que conectou a sistemas reais.

## 8. Natureza do protótipo

A documentação acadêmica adota **protótipo descartável**. O código serve para aprender, validar entendimento, fluxos e interface. O professor informou que a entrega pode consistir no protótipo; portanto, o agente deve entregar uma demonstração funcional, mas deixar claro que ela não é uma solução pronta para operação institucional.

## 9. Critério geral de sucesso

Uma pessoa da Assessoria Jurídica deve conseguir entender a navegação sem explicação técnica, registrar e localizar uma demanda, acompanhar seus registros relacionados e demonstrar pelo menos um fluxo de solicitação/resposta, um fluxo jurídico e uma análise de propostas. As informações devem permanecer coerentes entre telas e o histórico deve refletir as operações realizadas.
