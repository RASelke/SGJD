# Projeto de UI/UX — diretrizes para o protótipo

## 1. Objetivo da interface

A interface deve apoiar a rotina da Assessoria Jurídica: localizar rapidamente demandas, identificar prazos e pendências, abrir o dossiê de um caso, registrar solicitações/respostas e consultar o histórico. O usuário deve compreender a situação de cada demanda sem depender de memória ou planilhas paralelas.

## 2. Direção visual recomendada

- Aplicação web institucional, clara e sóbria.
- Aparência profissional e organizada; evitar visual de landing page, painel genérico de vendas ou excesso de cartões decorativos.
- Usar base neutra (branco/cinza muito claro), texto escuro e acentos discretos em verde institucional e azul-marinho. Não reproduzir logotipo oficial do IFC se ele não estiver disponível nos arquivos.
- Fonte legível e hierarquia consistente de títulos, rótulos, tabelas e dados.
- Ícones simples e consistentes.
- Densidade adequada a um sistema administrativo: tabelas compactas, filtros úteis e formulários objetivos.
- Não depender apenas de cores para estados; sempre exibir rótulo textual.

## 3. Navegação principal

Sidebar recomendada:

1. Painel
2. Demandas
3. Solicitações de informação
4. Fluxo jurídico
5. Banco de pareceres
6. Compras e licitações
7. Histórico (pode ser página própria ou filtro global)

No cabeçalho: título da página, breadcrumb quando aplicável, busca global simples e identificação “Usuário de demonstração — Assessoria Jurídica”. Não criar área administrativa complexa sem necessidade.

## 4. Telas obrigatórias

### 4.1 Painel (Dashboard)

Deve apresentar os indicadores RS41:
- total de demandas;
- pendentes/em acompanhamento;
- próximas do vencimento;
- atrasadas;
- solicitações aguardando resposta;
- distribuição das demandas por etapa/status.

Abaixo, incluir listas úteis como “Prazos próximos”, “Solicitações pendentes” e “Demandas atualizadas recentemente”. Cada linha deve levar ao registro correspondente.

### 4.2 Lista de demandas

- Tabela com código, assunto, origem, etapa/status, responsável, data de recebimento e prazo/data limite.
- Pesquisa por código/texto/assunto.
- Filtros por status, responsável, origem e período.
- Indicador textual “Atrasada” ou “Próxima do vencimento” quando aplicável.
- Botão “Nova demanda”.
- Estado vazio com orientação para cadastrar ou limpar filtros.

### 4.3 Cadastro de demanda

- Formulário dividido em seções simples: identificação, descrição, origem, recebimento/responsável e prazo.
- Mostrar claramente campos obrigatórios e validação junto ao campo.
- Campo de origem com opções do enum e detalhe condicional.
- Ação principal “Salvar demanda”; ação secundária “Cancelar/Voltar”.
- Ao salvar, mostrar código gerado e atalho para abrir o detalhe.

### 4.4 Detalhe da demanda

Cabeçalho com código, assunto, estado/etapa, alerta de prazo e ações permitidas. Organizar o conteúdo em abas ou seções:

- Visão geral;
- Documentos;
- Solicitações e respostas;
- Fluxo jurídico;
- Pareceres relacionados;
- Histórico.

Ações: editar, alterar etapa/status, registrar prazo/prorrogação, anexar documento, registrar solicitação, registrar encaminhamento, concluir, cancelar ou arquivar conforme estado.

### 4.5 Solicitações de informação

- Lista com demanda, destinatário, setor/campus, enviada em, prazo de retorno, status e recebida em.
- Filtros por pendente/respondida e por demanda.
- Detalhe da solicitação com conteúdo e resposta relacionada.
- Ação “Registrar resposta” para solicitações pendentes.

### 4.6 Fluxo jurídico

Na demanda, exibir uma linha temporal ou quadro de etapas:
- Assessoria;
- encaminhamento à Procuradoria;
- manifestação/resposta do Procurador;
- encaminhamento à Reitoria;
- situação/data de assinatura.

Cada etapa deve poder ser registrada manualmente pela Assessoria e entrar no histórico. Não apresentar envio automático ou login dos participantes externos.

### 4.7 Banco de pareceres

- Lista pesquisável.
- Filtros por assunto, palavras-chave e tipo de processo.
- Identificar demanda vinculada, data e documentos.
- Criar registro do tipo PARECER.
- A busca por parecer semelhante (RS31) deve aparecer como “futura/não disponível nesta versão” somente se necessário; não criar botão que simule resultados inteligentes.

### 4.8 Compras e licitações

- Lista de processos associados a demandas.
- Cadastro de processo, itens, especificações e requisitos obrigatórios.
- Cadastro de propostas e fornecedores.
- Tabela de verificação por requisito (atendido/não atendido/observação).
- Mostrar elegibilidade e ordenação crescente por preço somente para elegíveis.
- Destacar até três menores apenas quando a opção do processo estiver marcada.
- Aviso visível: “A classificação é apoio à análise e não substitui a decisão do responsável”.

### 4.9 Histórico

- Linha do tempo ordenada por data/hora descendente ou ascendente, conforme clareza.
- Mostrar ação, usuário, entidade, momento e detalhes.
- Não oferecer edição ou exclusão de eventos.

## 5. Estados e feedback

Todas as telas que carregam dados devem ter:
- estado de carregamento;
- estado vazio;
- estado de erro com possibilidade de tentar novamente;
- feedback de sucesso após salvar;
- mensagens de validação específicas.

Confirmações devem ser usadas para operações de mudança de estado, arquivamento ou cancelamento. Não confirmar operações que não foram persistidas.

## 6. Formulários e usabilidade

- Rótulos sempre visíveis; não usar placeholder como único rótulo.
- Formatos de data brasileiros (`dd/MM/yyyy`) e valores monetários em Real (`R$`).
- Campos longos para descrição/observação.
- Autopreenchimento de relacionamentos quando o usuário já está dentro de uma demanda.
- Preservar valores preenchidos se houver erro de validação.
- Botões com verbos claros: “Cadastrar demanda”, “Salvar solicitação”, “Registrar resposta”, “Anexar documento”, “Encaminhar à Procuradoria”.
- Ao voltar de um detalhe para a lista, preservar filtros quando possível.

## 7. Responsividade e acessibilidade

- Priorizar desktop institucional (largura típica de notebook), mas permitir uso em tablet/celular.
- Sidebar pode colapsar em telas menores.
- Tabelas devem permitir rolagem horizontal sem quebrar a página.
- Contraste suficiente, foco visível, navegação por teclado e áreas de toque adequadas.
- Status sempre acompanhado de texto, ícone ou descrição; nunca usar somente vermelho/verde.

## 8. Regras de acabamento visual

- Criar um layout consistente compartilhado entre os módulos.
- Usar espaçamentos regulares, alinhamento de colunas e títulos curtos.
- Evitar excesso de sombras, gradientes, animações ou cartões vazios.
- Usar gráficos somente quando representarem os indicadores do requisito.
- Incluir dados de demonstração plausíveis e claramente fictícios.
- O protótipo deve parecer um sistema administrativo utilizável, não uma coleção de wireframes estáticos.
