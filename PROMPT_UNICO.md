# PROMPT ÚNICO — Construir o protótipo web do SGDJ

> Copie todo o conteúdo deste arquivo e envie uma única vez ao seu agente de programação com a pasta deste kit aberta como contexto. Não envie apenas este texto sem os arquivos do pacote.

---

Você é uma equipe sênior multidisciplinar formada por Product Owner, analista de requisitos, arquiteto de software, designer de produto/UI, desenvolvedor full-stack e engenheiro de QA. Sua tarefa é **CONSTRUIR AGORA** um protótipo web funcional, navegável, visualmente profissional e demonstrável do **Sistema de Gestão de Demandas Jurídicas (SGDJ)**, projeto acadêmico do curso de Engenharia de Software do Instituto Federal Catarinense (IFC), Campus Blumenau.

## 1. Resultado que preciso

Entregue uma aplicação web completa para demonstração ao professor. Não entregue apenas um plano, uma especificação, wireframes estáticos, um protótipo visual sem comportamento ou um esqueleto de projeto. Leia o contexto, tome as decisões provisórias descritas nos arquivos, implemente, execute e teste.

O professor informou que **um protótipo é suficiente para a entrega acadêmica**. Portanto, a meta é demonstrar os fluxos e validar a interface e as regras principais. Não transforme o trabalho em uma plataforma institucional de produção, não implemente integrações que dependam de credenciais e não afirme que o protótipo é seguro ou homologado para uso real.

## 2. Leia os arquivos antes de codificar

Leia integralmente, nesta ordem:

1. `AGENTS.md`.
2. `docs/00_CONTEXTO_DO_PRODUTO.md`.
3. `docs/01_REQUISITOS_COMPLETOS.md`.
4. `docs/02_REGRAS_DE_NEGOCIO_E_ESTADOS.md`.
5. `docs/03_MODELO_DE_DADOS.md`.
6. `docs/04_FLUXOS_E_CASOS_DE_USO.md`.
7. `docs/05_UI_UX_E_TELAS.md`.
8. `docs/06_ARQUITETURA_E_STACK.md`.
9. `docs/07_CRITERIOS_DE_ACEITE_E_TESTES.md`.
10. `docs/08_DADOS_DEMO_E_ROTEIRO.md`.
11. `docs/09_PREMISSAS_E_PENDENCIAS.md`.
12. `docs/10_MAPA_DE_COBERTURA.md`.
13. As skills locais em `.agents/skills/`.
14. Examine `referencias/Documentacao_Final_Completa.docx`, `referencias/Matriz_Requisitos_RU_RS.xlsx` e `referencias/Diagrama_Classes_Rascunho.png`. O DOCX e a planilha são referências documentais; o diagrama de classes é um rascunho com problemas identificados, não deve ser copiado cegamente.

O material contém a descrição acadêmica, os 17 RU, 41 RS, 9 RNF, 9 RD e 5 RI, matriz RU × RS, casos de uso, diagramas de atividade/sequência, componentes, implantação e proposta de UI. Preserve os IDs e o sentido dos requisitos.

Se a documentação e o rascunho de classes divergirem, siga os requisitos e as decisões de modelagem registradas em `docs/03_MODELO_DE_DADOS.md`. Se ainda houver lacuna, use as decisões provisórias de `docs/09_PREMISSAS_E_PENDENCIAS.md` e registre-a. **Não interrompa a execução para fazer perguntas** quando a lacuna puder ser tratada como configuração do protótipo.

## 3. Inspecione o repositório existente

Antes de criar arquivos:

- verifique a estrutura do repositório, linguagens, dependências, scripts e código existente;
- preserve funcionalidades e escolhas técnicas que já estejam funcionando;
- não apague nem substitua o projeto sem uma justificativa concreta;
- se estiver vazio, use a stack recomendada abaixo;
- se houver um esqueleto gerado anteriormente, evolua-o para um protótipo utilizável, corrigindo problemas.

## 4. Stack recomendada se o repositório estiver vazio

Use a orientação técnica de `docs/06_ARQUITETURA_E_STACK.md`:

- Next.js App Router + React + TypeScript;
- Tailwind CSS e componentes acessíveis (shadcn/ui ou equivalentes);
- Lucide React para ícones;
- Prisma + SQLite para persistência local;
- React Hook Form + Zod ou validação tipada equivalente;
- Recharts apenas para gráficos úteis do Dashboard;
- armazenamento local de anexos em diretório não público, com metadados no SQLite;
- Vitest e Playwright, se disponíveis no ambiente.

Não introduza serviços externos pagos, contas cloud, API keys ou dependências institucionais. Se a stack existente for diferente e funcionar bem, mantenha-a.

## 5. Usuário e limites institucionais

O ator principal é o **Usuário da Assessoria Jurídica**. Procurador, Reitor, setores e campi são participantes do processo e podem aparecer como destinatários, remetentes, responsáveis ou entidades relacionadas; não os transforme em usuários com login, a menos que o código existente ou uma instrução explícita demonstre isso.

Para a demonstração, disponibilize acesso simples como “Usuário de demonstração — Assessoria Jurídica”. Não exija senha institucional e não armazene credenciais reais. RNF01 e RNF02 estão propostos para validação; não simule um sistema de autenticação homologado.

Todos os dados devem ser fictícios. Nunca use nomes, e-mails, processos ou documentos reais do IFC ou de terceiros.

## 6. Funcionalidades que precisam funcionar

Implemente os seguintes módulos conectados à mesma persistência:

### 6.1 Painel (Dashboard)

Mostrar no mínimo os indicadores RS41:
- quantidade total de demandas;
- demandas pendentes/em acompanhamento;
- demandas próximas do vencimento;
- demandas atrasadas;
- solicitações aguardando resposta;
- quantidade de demandas por etapa/status.

Os valores precisam ser calculados a partir do banco de dados. Incluir uma lista de prazos próximos, solicitações pendentes e demandas recentes, com links para abrir os registros.

### 6.2 Gestão de demandas

- listar e pesquisar demandas por código, texto/assunto, status/etapa, responsável, origem e período;
- filtrar e limpar filtros;
- cadastrar demanda com assunto, descrição, origem/canal, detalhes de origem, data de recebimento e dados de prazo/responsável quando aplicáveis;
- gerar código único no servidor/banco;
- editar informações enquanto a demanda estiver em acompanhamento;
- abrir detalhe com informações, documentos, solicitações/respostas, fluxo, pareceres e histórico;
- alterar etapa/status com confirmação/motivo quando aplicável;
- concluir, cancelar e arquivar sem apagar o histórico ou os documentos.

### 6.3 Prazos e alertas

- suportar dias corridos e dias úteis;
- quando dias úteis forem usados, excluir finais de semana e feriados que estejam no calendário de configuração;
- não presumir calendário oficial de feriados do IFC ou de algum município/estado;
- não aplicar automaticamente 10 dias úteis a toda demanda; o prazo é definido/configurado conforme o tipo de demanda;
- permitir prorrogação, criando novo registro e preservando o prazo anterior;
- destacar visualmente prazos próximos e vencidos com texto, não apenas cor;
- tratar “atrasada” como condição derivada de prazo e status, não como etapa que apaga a fase da demanda.

### 6.4 Documentos

- permitir anexar arquivo a uma demanda;
- registrar nome original, tipo, data/hora, autor de demonstração, tamanho e vínculo;
- permitir visualizar/baixar arquivo associado;
- permitir, quando útil, associar o documento a uma solicitação ou resposta sem perder a demanda principal;
- armazenar o conteúdo no diretório local e metadados no banco;
- centralizar formatos e tamanho máximo em configuração, identificando os limites como provisórios.

### 6.5 Solicitações de informação e respostas

- criar solicitação vinculada a uma demanda;
- registrar conteúdo, destinatário, setor/campus, data de envio e prazo quando aplicável;
- permitir criar um contato fictício sem criar conta de acesso;
- listar pendentes e respondidas;
- registrar resposta recebida vinculada à solicitação de origem e à demanda;
- registrar data de recebimento, remetente, tipo, assunto, resumo e documentos;
- atualizar o status da solicitação de forma coerente;
- destacar solicitações próximas do vencimento;
- garantir que nenhuma resposta de solicitação fique sem vínculo com sua origem.

### 6.6 Fluxo jurídico Assessoria–Procuradoria–Reitoria

Permitir à Assessoria registrar manualmente:
- encaminhamento para Procuradoria;
- data e manifestação/resposta do Procurador;
- encaminhamento posterior à Reitoria;
- data e situação da assinatura do Reitor, inclusive quando externa ao sistema.

Mostrar os registros em linha do tempo e manter histórico. Não enviar e-mail, não chamar SIGAA e não conectar ferramenta de assinatura. Deixar claro que são registros manuais no protótipo.

### 6.7 Banco de pareceres

- cadastrar parecer vinculado a uma demanda;
- registrar assunto, palavras-chave, tipo de processo, data e documentos associados;
- pesquisar por assunto, palavra-chave e tipo de processo;
- abrir detalhes e documentos anteriores.

Para simplificar conforme `docs/03_MODELO_DE_DADOS.md`, tratar parecer como registro de Resposta com tipo `PARECER` e metadados de pesquisa, sem duplicar conteúdo. **Não implementar RS31** (similaridade automática); é funcionalidade futura.

### 6.8 Compras e licitações

- cadastrar detalhamento de compra/licitação ligado a uma demanda;
- cadastrar produto/serviço, quantidade, especificação;
- cadastrar requisitos obrigatórios do edital;
- cadastrar fornecedores e propostas com preço;
- avaliar manualmente se cada proposta atende a cada requisito obrigatório;
- considerar elegível apenas a proposta que atende a todos os requisitos obrigatórios;
- ordenar apenas as propostas elegíveis por preço crescente;
- destacar as três menores somente quando o processo estiver configurado para isso;
- mostrar claramente que a classificação é apoio à análise e não substitui a decisão administrativa.

Não usar IA para ler documentos e decidir se proposta atende edital. Não escolher vencedor, adjudicar, contratar nem contatar fornecedor automaticamente.

### 6.9 Histórico/auditoria

Toda ação relevante deve gerar evento persistido com data/hora, usuário de demonstração, ação, registro afetado e detalhes. Incluir cadastro/edição de demanda, status, prazo/prorrogação, documento, solicitação, resposta, encaminhamento, parecer e proposta. Não permitir editar/apagar eventos históricos.

## 7. Regras de estado e relações do domínio

Siga `docs/02_REGRAS_DE_NEGOCIO_E_ESTADOS.md` e `docs/03_MODELO_DE_DADOS.md`.

Estados de demanda do protótipo:
- `ASSESSORIA`;
- `PROCURADORIA_AGUARDANDO_RESPOSTA`;
- `REITORIA_AGUARDANDO_ASSINATURA`;
- `CONCLUIDA`;
- `CANCELADA`;
- `ARQUIVADA`.

Atraso é alerta calculado, não substitui o estado.

Estados de solicitação:
- `PENDENTE`;
- `CONCLUIDA` (na interface, apresentar como respondida/concluída quando houver resposta);
- `ARQUIVADA`.

Origem: `EMAIL`, `MENSAGEM`, `PRESENCIAL`, `SIGAA`, `CORREIO`, `OUTRO`.

Tipo de resposta: `MANIFESTACAO`, `PARECER`, `DECISAO`, `IMPUGNACAO`, `OUTRA`. Cancelamento é status, não tipo.

Vínculos obrigatórios:
- documento sempre pertence a uma demanda principal;
- solicitação pertence a uma demanda;
- resposta de solicitação aponta para a solicitação original;
- parecer fica vinculado a demanda;
- propostas pertencem a processo de compra/licitação;
- somente propostas elegíveis são ordenadas por preço.

## 8. Direção visual e experiência

Crie um sistema administrativo profissional, moderno e sóbrio, com identidade própria e acentos discretos verde institucional/azul-marinho. Não use logotipo oficial do IFC se não estiver disponível.

Use uma navegação lateral persistente com:

- Painel;
- Demandas;
- Solicitações de informação;
- Fluxo jurídico;
- Banco de pareceres;
- Compras e licitações;
- Histórico.

Telas obrigatórias e comportamento esperado:

1. **Dashboard:** indicadores, distribuição por status e listas acionáveis.
2. **Demandas:** tabela com busca/filtros e ação de cadastro.
3. **Cadastro de demanda:** formulário claro, validação, geração de código e confirmação.
4. **Detalhe da demanda:** visão geral, documentos, solicitações/respostas, fluxo, pareceres e histórico.
5. **Solicitações:** lista, filtros, detalhe e registro de resposta.
6. **Fluxo jurídico:** linha do tempo e formulários de etapas manuais.
7. **Pareceres:** pesquisa, cadastro e visualização.
8. **Compras/licitações:** itens, requisitos, propostas, avaliação e classificação.
9. **Histórico:** timeline consultável e somente leitura.

Regras de UI:
- Interface integralmente em português brasileiro.
- Datas no padrão `dd/MM/yyyy`; valores em `R$`.
- Campos com rótulos visíveis, validação próxima ao campo, estados vazios/erro/sucesso/carregamento.
- Todos os botões devem funcionar.
- Status sempre com texto, não somente cor.
- Desktop-first, adaptável a tablet e celular.
- Acessibilidade básica: foco visível, teclado, contraste e labels.
- Evite gráficos decorativos, cards redundantes, gradientes e visual genérico de template.
- Preservar filtros ao voltar à lista quando razoável.

## 9. Dados de demonstração

Implemente seed idempotente com dados fictícios conforme `docs/08_DADOS_DEMO_E_ROTEIRO.md`:
- demandas em diferentes etapas;
- uma próxima do vencimento e outra atrasada (datas relativas ao dia de execução do seed);
- uma demanda concluída consultável;
- solicitação pendente e solicitação respondida;
- documentos de demonstração;
- eventos de histórico;
- manifestações/etapas de fluxo jurídico;
- pareceres pesquisáveis;
- processo de compra com itens, requisitos obrigatórios, quatro propostas, ao menos uma não elegível e pelo menos três elegíveis.

Não usar dados reais. Não embutir conteúdo jurídico real em documentos seed.

## 10. Qualidade técnica e execução

- Use TypeScript estrito ou tipagem equivalente.
- Separe UI, regras de aplicação e persistência.
- Use validação tipada.
- Persista os dados no SQLite/local storage de arquivo conforme a stack.
- Registre eventos na mesma transação da mutação quando possível.
- Não faça exclusão física de demandas ou histórico.
- Não expor caminhos locais arbitrários de arquivos.
- Não armazenar senha em texto puro.
- Faça tratamento de erros consistente.
- Inclua `.gitignore` para DB local, uploads e segredos.
- Documente variáveis de ambiente sem incluir segredos reais.

Se o repositório estiver vazio, preferir Next.js + TypeScript + Tailwind + Prisma + SQLite. Forneça comandos equivalentes a:

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Adapte scripts aos nomes reais e documente como executar o protótipo.

## 11. Plano de execução obrigatório

Execute as etapas abaixo sem parar para pedir autorização após o planejamento:

1. Inspecionar o projeto e ler o pacote de especificação.
2. Criar um plano interno curto e uma tabela de requisitos a implementar.
3. Definir schema/modelo e migrações.
4. Implementar serviços e regras de domínio.
5. Implementar layout compartilhado e navegação.
6. Implementar Dashboard e módulos de demandas/documentos/prazos.
7. Implementar solicitações/respostas e fluxo jurídico.
8. Implementar banco de pareceres.
9. Implementar compras/licitações.
10. Implementar seed de dados fictícios.
11. Implementar testes de regras e fluxos principais.
12. Executar lint, typecheck, testes e build; corrigir falhas.
13. Se houver browser/ferramenta visual, abrir a aplicação e testar os fluxos principais em desktop e viewport mobile; capturar evidências se possível.
14. Criar documentação de execução, limitações e roteiro de demonstração.

Não termine após a etapa 2. O objetivo é deixar o protótipo construído no repositório.

## 12. Arquivos de documentação que devem existir no repositório final

Crie ou atualize:

- `README.md`: descrição, pré-requisitos, instalação, migrations, seed, execução, conta/modo de demonstração e comandos de teste.
- `docs/IMPLEMENTACAO_RASTREABILIDADE.md`: para cada RS01–RS41, marcar `Implementado`, `Parcial`, `Futuro` ou `Fora do protótipo`, com telas/serviços e teste/evidência associados.
- `docs/ROTEIRO_DE_DEMONSTRACAO.md`: roteiro de 8–12 minutos para apresentar ao professor.
- `docs/LIMITACOES_DO_PROTOTIPO.md`: integrações manuais, requisitos propostos para validação, decisões provisórias e restrições técnicas.
- `docs/DECISOES_TECNICAS.md`: decisões que o agente tomou quando a documentação deixava lacunas.

Não altere o DOCX acadêmico original do pacote. A documentação gerada para desenvolvimento deve ser separada dele.

## 13. Critérios de pronto

Considere o trabalho pronto somente quando:

- a aplicação inicia localmente;
- o seed é executável;
- as telas principais estão navegáveis;
- cadastro/consulta/edição de demanda funciona;
- documentos podem ser anexados e recuperados;
- prazos e prorrogações preservam histórico;
- solicitações e respostas mantêm os vínculos corretos;
- o fluxo jurídico pode ser registrado manualmente;
- pareceres podem ser cadastrados e pesquisados;
- propostas podem ser avaliadas e ordenadas corretamente;
- o Dashboard reflete os dados do banco;
- eventos de histórico são criados;
- os testes relevantes foram executados ou suas limitações foram declaradas;
- README e limitações estão documentados.

## 14. Resposta final do agente

Ao concluir, responda com:

1. resumo do que foi construído;
2. stack e estrutura principal;
3. comandos exatos para instalar e executar;
4. endereço local esperado;
5. funcionalidades implementadas;
6. testes realmente executados e respectivos resultados;
7. limitações e requisitos não implementados;
8. caminho do roteiro de demonstração.

Se algo falhou, seja explícito. Não alegue que executou testes, abriu a aplicação ou validou integrações se isso não aconteceu.

**Agora leia os arquivos e construa o protótipo completo.**
