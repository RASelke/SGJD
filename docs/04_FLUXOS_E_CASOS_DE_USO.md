# Fluxos funcionais e casos de uso

Este documento orienta a implementação dos fluxos principais. Os identificadores UC01–UC03 são usados para a demonstração do protótipo e devem manter coerência com os diagramas acadêmicos existentes.

## UC01 — Cadastrar demanda jurídica

**Ator:** Usuário da Assessoria Jurídica.  
**Requisitos principais:** RS01, RS02, RS03, RS07, RS08, RS40.  
**Objetivo:** registrar uma nova demanda com seus dados descritivos e canal de origem.

### Pré-condições

- O usuário está na aplicação em modo de demonstração.
- O cadastro de nova demanda está disponível.

### Fluxo principal

1. O usuário seleciona “Nova demanda”.
2. O sistema exibe o formulário.
3. O usuário informa assunto, descrição e demais dados de identificação/aproximação do caso.
4. O usuário seleciona o canal de origem: e-mail, mensagem, presencial, SIGAA, correio ou outro.
5. Se necessário, informa detalhes da origem, como assunto de e-mail, referência externa ou observação.
6. O usuário informa data de recebimento e, quando aplicável, prazo e responsável.
7. O usuário confirma o cadastro.
8. O sistema valida os dados.
9. O sistema gera um código único.
10. O sistema salva a demanda e a origem.
11. O sistema registra o evento de criação no histórico.
12. O sistema apresenta a confirmação e o identificador gerado.

### Fluxos alternativos

- **A1 — Campo obrigatório ausente:** o sistema indica os campos que precisam de preenchimento, não salva a demanda e mantém os dados já informados para correção.
- **A2 — Formato inválido:** o sistema indica o campo e o formato esperado; após a correção, o usuário pode confirmar novamente.
- **A3 — Falha ao salvar:** o sistema apresenta mensagem de erro, não informa sucesso e mantém os dados no formulário para nova tentativa.
- **A4 — Canal “Outro”:** o sistema solicita uma descrição do canal para que a origem não fique ambígua.

### Pós-condições

- A demanda está persistida com código único e origem.
- O histórico contém o evento de cadastro.
- A demanda aparece na lista e nos indicadores aplicáveis.

## UC02 — Registrar solicitação de informação

**Ator:** Usuário da Assessoria Jurídica.  
**Requisitos principais:** RS20, RS22, RS23, RS40; regras RD04 e RD05 são aplicáveis ao vínculo de registros.  
**Objetivo:** registrar uma solicitação de informação associada a uma demanda e a um destinatário.

### Pré-condições

- Existe uma demanda cadastrada.
- O usuário abriu ou selecionou essa demanda.

### Fluxo principal

1. O usuário seleciona uma demanda existente.
2. O sistema consulta a demanda e exibe seus dados de identificação.
3. O usuário escolhe “Nova solicitação de informação”.
4. O sistema exibe o formulário.
5. O usuário informa assunto/conteúdo da solicitação.
6. O usuário seleciona ou cadastra o destinatário e informa setor/campus.
7. O usuário informa data de envio e, quando aplicável, prazo de retorno.
8. O usuário confirma o registro.
9. O sistema valida os dados e a existência da demanda.
10. O sistema salva a solicitação vinculada à demanda com status pendente.
11. O sistema registra evento no histórico da demanda.
12. O sistema apresenta confirmação.

### Fluxos alternativos

- **A1 — Demanda não encontrada:** o sistema informa que a demanda não existe ou não está disponível e não cria a solicitação.
- **A2 — Dados obrigatórios ausentes/inválidos:** o sistema mostra os erros e permite corrigir antes de salvar.
- **A3 — Destinatário não cadastrado:** o usuário pode cadastrar um contato simples (pessoa/setor/campus) e continuar, sem criar um novo usuário/login.
- **A4 — Falha ao salvar:** o sistema informa o problema e não apresenta confirmação de sucesso.

### Pós-condições

- A solicitação está vinculada a uma demanda e a um destinatário.
- A solicitação aparece na lista de pendências.
- O histórico da demanda registra o evento.

## UC02.1 — Registrar resposta de uma solicitação

**Ator:** Usuário da Assessoria Jurídica.  
**Requisitos principais:** RS20, RS24, RS25, RS40; RD05.  
**Objetivo:** associar uma resposta recebida à solicitação que a originou.

### Fluxo principal

1. O usuário abre uma solicitação pendente.
2. O usuário escolhe “Registrar resposta”.
3. O sistema exibe formulário com a solicitação de origem.
4. O usuário informa remetente, tipo, assunto, conteúdo/resumo e data de recebimento.
5. Se houver documento, o usuário anexa o arquivo.
6. O usuário confirma.
7. O sistema valida e salva a resposta com vínculo à solicitação e à demanda.
8. O sistema atualiza a solicitação para concluída/respondida.
9. O sistema registra evento no histórico.
10. O sistema confirma o registro.

### Fluxos alternativos

- **A1 — Solicitação já arquivada:** bloquear a inclusão ou exigir reabertura explícita, registrando a ação. Não sobrescrever silenciosamente o status.
- **A2 — Resposta sem solicitação de origem:** não permitir registrar como resposta dessa solicitação; permitir apenas outro tipo de manifestação ligada diretamente à demanda quando cabível.
- **A3 — Dados inválidos:** apresentar validação e manter o formulário preenchido.

## UC03 — Analisar propostas de compras/licitações

**Ator:** Usuário da Assessoria Jurídica.  
**Requisitos principais:** RS37, RS38, RS39; regras RD08 e RD09.  
**Objetivo:** verificar o atendimento aos requisitos obrigatórios do edital e ordenar por preço apenas as propostas elegíveis.

### Pré-condições

- Existe uma demanda de compras/licitações com um ProcessoCompra associado.
- Há requisitos obrigatórios definidos para o processo.
- Há propostas cadastradas ou o usuário pode cadastrá-las.

### Fluxo principal

1. O usuário abre o módulo Compras/Licitações e seleciona um processo.
2. O sistema apresenta itens, requisitos obrigatórios e propostas já cadastradas.
3. O usuário cadastra propostas e informa fornecedor, valor e demais dados disponíveis.
4. Para cada proposta, o usuário avalia cada requisito obrigatório como atendido ou não atendido, registrando observação quando necessário.
5. O sistema calcula a elegibilidade: todos os requisitos obrigatórios precisam estar atendidos.
6. O sistema separa propostas elegíveis das não elegíveis.
7. O sistema ordena as propostas elegíveis por preço crescente.
8. Se o processo estiver configurado para destaque das três menores, o sistema destaca até três propostas elegíveis de menor valor.
9. O sistema apresenta a classificação e a situação de cada critério.

### Fluxos alternativos

- **A1 — Processo sem requisitos obrigatórios:** o sistema informa que a análise de elegibilidade depende de cadastrar os critérios antes de classificar.
- **A2 — Processo sem propostas:** exibir estado vazio e orientar o cadastro; não gerar classificação fictícia.
- **A3 — Nenhuma proposta elegível:** informar que nenhuma proposta atende a todos os requisitos; não ordenar as não elegíveis como se estivessem aptas.
- **A4 — Destaque das três menores não aplicável:** apresentar apenas a ordenação completa das elegíveis.
- **A5 — Preço ausente ou inválido:** impedir a ordenação da proposta até que o valor seja corrigido.

### Pós-condições

- As avaliações estão persistidas.
- A elegibilidade está calculada a partir dos requisitos obrigatórios.
- A lista de elegíveis está ordenada por preço.
- Quando configurado, até três propostas elegíveis de menor valor estão destacadas.
- O histórico registra cadastro/alteração de proposta e avaliação.

## Fluxos complementares necessários

### Alterar status de demanda

1. Usuário abre uma demanda.
2. Escolhe novo estado/etapa e informa motivo quando necessário.
3. Sistema valida transição permitida, atualiza estado e registra histórico.
4. Demanda continua consultável.

### Prorrogar prazo

1. Usuário abre dados de prazo da demanda.
2. Informa novo prazo, unidade e justificativa.
3. Sistema calcula data limite conforme configuração.
4. Sistema cria novo registro de prazo, mantendo o anterior.
5. Sistema registra histórico e atualiza indicadores.

### Registrar encaminhamento para Procuradoria/Reitoria

1. Usuário seleciona a demanda.
2. Registra etapa, destino, data, observações e documentos relacionados.
3. Sistema atualiza a etapa conforme a operação escolhida e registra histórico.
4. Após receber manifestação/assinatura externamente, o usuário registra data, tipo e situação no sistema.

### Cadastrar e pesquisar parecer

1. Usuário cria registro do tipo PARECER associado a uma demanda.
2. Informa assunto, palavras-chave e tipo de processo.
3. Anexa ou vincula documento.
4. Sistema salva e registra histórico.
5. Na pesquisa, usuário filtra por assunto, palavra-chave e tipo de processo.

### Consultar histórico

O histórico deve poder ser filtrado/visualizado por data, tipo de evento e autor e deve preservar a ordem temporal.

## Observação sobre diagramas

A documentação acadêmica atual possui diagramas de atividade e sequência de UC01 e UC02. UC03 é um fluxo adicional de demonstração proposto nos materiais de trabalho anteriores; o agente pode usar esta descrição para implementar o módulo e, caso solicitado, gerar os diagramas correspondentes. Não afirmar que os diagramas de UC03 já estão incorporados no DOCX se não estiverem.
