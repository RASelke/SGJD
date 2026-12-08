# Catálogo completo de requisitos — SGDJ

> Fonte primária: `referencias/Documento_Base_SGDJ_AV3.docx`, seções 7.2 a 7.6. Os textos abaixo foram extraídos das tabelas da documentação revisada. Quando houver dúvida, consulte o DOCX original.

> Na demonstração atual, o módulo de compras e licitações (RS37–RS39 no documento-base) está fora do protótipo. O catálogo preserva os requisitos acadêmicos.

## 1. Requisitos de usuário (RU)

| ID | Descrição |
| --- | --- |
| RU01 | Consultar e preservar pareceres, respostas e documentos de demandas anteriores, de modo que o conhecimento jurídico produzido possa ser reutilizado. |
| RU02 | Cadastrar e acompanhar demandas jurídicas desde o recebimento até a conclusão ou arquivamento. |
| RU03 | Acompanhar prazos de resposta, identificar demandas próximas do vencimento e localizar demandas atrasadas. |
| RU04 | Anexar, visualizar e consultar documentos relacionados a uma demanda. |
| RU05 | Visualizar o histórico completo de uma demanda, incluindo alterações de status, encaminhamentos, solicitações, respostas e documentos. |
| RU06 | Localizar demandas e pareceres por meio de pesquisa e filtros. |
| RU07 | Registrar para qual pessoa, setor ou campus uma solicitação de informação foi encaminhada. |
| RU08 | Acompanhar o status atual de cada demanda e saber quais demandas aguardam resposta. |
| RU09 | Identificar como a demanda foi recebida e registrar informações da origem, como e-mail, mensagem, atendimento presencial, SIGAA, correio ou outro meio. |
| RU10 | Consultar demandas concluídas e utilizar informações anteriores como referência em novos casos. |
| RU11 | Registrar solicitações de informação, acompanhar respostas e manter o vínculo entre cada solicitação e sua respectiva resposta. |
| RU12 | Acompanhar o fluxo da documentação entre Assessoria Jurídica, Procuradoria e Reitoria, registrando manifestações, datas e situação da assinatura. |
| RU13 | Visualizar, na tela inicial, um resumo das demandas pendentes, próximas do vencimento, atrasadas, aguardando resposta e distribuídas por status. |
| RU14 | Cadastrar demandas relacionadas a compras e licitações, incluindo produto ou serviço, quantidade, especificações e requisitos obrigatórios. |
| RU15 | Receber alertas visuais sobre prazos de demandas e solicitações de informação que estejam próximos do vencimento. |
| RU16 | Apoiar a análise de propostas de compras/licitações, identificando empresas que atendam aos requisitos do edital e permitindo a classificação das propostas elegíveis por preço. |
| RU17 | Como evolução futura, consultar sugestões de pareceres ou respostas semelhantes com base no assunto, palavras-chave e tipo de processo. |

## 2. Requisitos funcionais / requisitos de sistema (RS)

### Gestão de demandas

| ID | Descrição |
| --- | --- |
| RS01 | Permitir o cadastro de uma nova demanda jurídica. |
| RS02 | Gerar um identificador único para cada demanda cadastrada. |
| RS03 | Registrar as informações descritivas da demanda necessárias ao acompanhamento do processo. |
| RS04 | Permitir a edição dos dados de uma demanda enquanto ela estiver em acompanhamento, mantendo o histórico das alterações relevantes. |
| RS05 | Permitir concluir e arquivar demandas sem perder o acesso ao seu conteúdo e histórico. |
| RS06 | Permitir consultar demandas por identificador, texto, assunto, status, responsável, origem, período e outros filtros definidos no cadastro. |

### Origem da demanda

| ID | Descrição |
| --- | --- |
| RS07 | Registrar o meio pelo qual a demanda foi recebida: e-mail, mensagem, atendimento presencial, SIGAA, correio ou outro meio. |
| RS08 | Permitir registrar detalhes da origem quando aplicáveis, como título/assunto do e-mail, identificador do SIGAA ou observação equivalente. |

### Documentos e dossiê digital

| ID | Descrição |
| --- | --- |
| RS09 | Permitir anexar documentos a uma demanda. |
| RS10 | Permitir visualizar e baixar os documentos associados à demanda. |
| RS11 | Registrar, para cada documento, a data de inclusão e o tipo do documento. |
| RS12 | Manter cada documento vinculado à demanda correta, evitando associações indevidas entre demandas não relacionadas. |

### Status e acompanhamento

| ID | Descrição |
| --- | --- |
| RS13 | Permitir alterar o status da demanda. |
| RS14 | Registrar o histórico de alterações de status, incluindo data, usuário responsável e motivo quando necessário. |
| RS15 | Permitir listar demandas por status, inclusive as que estejam aguardando resposta. |
| RS16 | Destacar demandas próximas do vencimento e demandas atrasadas. |

### Prazos

| ID | Descrição |
| --- | --- |
| RS17 | Registrar a data de recebimento da demanda. |
| RS18 | Registrar o prazo de resposta e calcular/armazenar a data limite conforme a regra aplicável. |
| RS19 | Registrar a pessoa, setor ou campus responsável pela resposta quando houver encaminhamento. |
| RS20 | Registrar as datas de envio da solicitação e de recebimento da resposta. |
| RS21 | Permitir registrar prorrogação ou renovação de prazo, preservando o prazo anterior no histórico. |

### Solicitações de informação

| ID | Descrição |
| --- | --- |
| RS22 | Permitir cadastrar uma solicitação de informação vinculada a uma demanda. |
| RS23 | Registrar o destinatário da solicitação e o respectivo setor ou campus. |
| RS24 | Vincular a resposta recebida à solicitação correspondente. |
| RS25 | Permitir consultar solicitações pendentes e respondidas. |
| RS26 | Gerar alerta para solicitações próximas do vencimento. |

### Banco de pareceres

| ID | Descrição |
| --- | --- |
| RS27 | Permitir cadastrar e armazenar pareceres. |
| RS28 | Vincular cada parecer à demanda correspondente e aos seus documentos relacionados. |
| RS29 | Permitir pesquisar pareceres por assunto, palavras-chave, tipo de processo e outros critérios disponíveis. |
| RS30 | Permitir visualizar pareceres anteriores e seus documentos associados. |
| RS31 | Opcional/futuro: identificar e apresentar pareceres ou respostas semelhantes a uma nova demanda. |

### Fluxo Assessoria–Procuradoria–Reitoria

| ID | Descrição |
| --- | --- |
| RS32 | Permitir registrar o encaminhamento da documentação da Assessoria Jurídica para a Procuradoria. |
| RS33 | Registrar datas, manifestações e resposta do Procurador. |
| RS34 | Permitir registrar o encaminhamento da documentação à Reitoria após a etapa da Procuradoria. |
| RS35 | Registrar a data e a situação da assinatura do Reitor, inclusive quando a assinatura ocorrer externamente ao sistema. |
| RS36 | Manter o histórico das etapas e dos encaminhamentos desse fluxo. |

### Compras e licitações

| ID | Descrição |
| --- | --- |
| RS37 | Permitir cadastrar demandas de compras/licitações com produto ou serviço, quantidade, especificações e requisitos obrigatórios. |
| RS38 | Permitir registrar e verificar quais propostas atendem aos requisitos obrigatórios do edital. |
| RS39 | Permitir ordenar as propostas elegíveis por preço e identificar, quando aplicável ao processo, as três de menor valor para apoio ao contato sequencial. |

### Histórico e auditoria

| ID | Descrição |
| --- | --- |
| RS40 | Registrar, no histórico da demanda, data, horário, usuário responsável e ação executada, incluindo criação da demanda, inclusão de documento, solicitação de informação, registro de resposta e demais eventos relevantes. |

### Dashboard

| ID | Descrição |
| --- | --- |
| RS41 | Apresentar tela inicial com, no mínimo, quantidade total de demandas, demandas pendentes, próximas do vencimento, atrasadas, solicitações aguardando resposta e quantidade de demandas por status. |

## 3. Requisitos não funcionais (RNF)

| ID | Categoria | Descrição | Origem/Situação |
| --- | --- | --- | --- |
| RNF01 | Segurança de acesso | O sistema deverá exigir autenticação dos usuários antes do acesso às informações. | Proposto para validação |
| RNF02 | Controle de acesso | As permissões deverão poder ser diferenciadas de acordo com o perfil ou papel do usuário. | Proposto para validação |
| RNF03 | Integridade | O sistema deverá impedir perda ou sobrescrita silenciosa do histórico de demandas, documentos, prazos e encaminhamentos. | Proposto para validação |
| RNF04 | Rastreabilidade | As ações relevantes deverão possuir registro de data, horário e usuário responsável. | Derivado do requisito de auditoria |
| RNF05 | Usabilidade | As telas principais deverão priorizar operações frequentes e apresentar estados, prazos e alertas de forma clara. | Proposto para validação |
| RNF06 | Compatibilidade | A solução deverá ser compatível com navegador web moderno em computadores de uso institucional. | Derivado da definição como Web app |
| RNF07 | Desempenho | Consultas deverão responder em tempo adequado ao volume de dados previsto para o setor. | Proposto para validação |
| RNF08 | Backup e recuperação | A implantação deverá prever a rotina de cópia de segurança e procedimento de recuperação dos dados. | Proposto para validação |
| RNF09 | Privacidade | O tratamento de dados pessoais e documentos deverá respeitar as regras institucionais e a legislação aplicável. | Proposto para validação |

**Importante:** RNF01, RNF02, RNF03, RNF05, RNF07, RNF08 e RNF09 estão marcados no documento como propostos para validação. RNF04 deriva de auditoria e RNF06 deriva da definição de aplicação web. Não transforme os itens propostos em regras institucionais confirmadas.

## 4. Requisitos de domínio (RD)

| ID | Regra de domínio |
| --- | --- |
| RD01 | A contagem de prazos deverá respeitar a unidade definida para cada tipo de demanda. Quando o processo exigir contagem em dias úteis, fins de semana e feriados não deverão ser contabilizados. |
| RD02 | Nos casos em que houver prazo de 10 dias úteis, a data limite deverá ser calculada a partir da data de recebimento registrada para a demanda. |
| RD03 | Quando houver prorrogação ou renovação de prazo, o novo prazo não deverá apagar o prazo anterior; ambos deverão permanecer registrados no histórico. |
| RD04 | Cada documento, solicitação, resposta e parecer deverá estar associado à demanda correspondente, preservando a relação entre os elementos do dossiê. |
| RD05 | Uma resposta de informação deverá estar vinculada à solicitação que a originou. |
| RD06 | No fluxo jurídico considerado no projeto, a documentação parte da Assessoria Jurídica, passa pela Procuradoria para manifestação e, após a etapa correspondente, segue para a Reitoria para assinatura quando aplicável. |
| RD07 | Demandas concluídas deverão permanecer disponíveis para consulta histórica e reutilização de conhecimento. |
| RD08 | Em processos de compras/licitações, somente propostas que atendam aos requisitos obrigatórios do edital deverão participar da classificação por preço. |
| RD09 | Quando a regra do processo exigir contato sequencial com as propostas de menor valor, o sistema deverá apoiar a identificação das três propostas elegíveis de menor preço sem substituir a decisão administrativa do responsável. |

## 5. Requisitos de interface externa (RI)

| ID | Interface | Requisito |
| --- | --- | --- |
| RI01 | E-mail institucional | Caso seja adotada integração automática, o sistema deverá receber ou importar informações de mensagens relacionadas a demandas, preservando ao menos remetente, assunto, data e anexos disponíveis. A viabilidade técnica e a forma de autenticação devem ser confirmadas. |
| RI02 | SIGAA | Caso o IFC disponibilize mecanismo de integração, o sistema deverá permitir registrar/importar demandas oriundas do SIGAA e armazenar o identificador de origem. A API ou forma de acesso ainda precisa ser validada. |
| RI03 | Arquivos/documentos | O sistema deverá permitir troca de arquivos por upload e download, mantendo metadados do documento e seu vínculo com a demanda. |
| RI04 | Assinatura externa | Quando a assinatura do Reitor ocorrer em ferramenta externa, o sistema deverá permitir registrar a situação, a data e anexar ou referenciar o documento final assinado. |
| RI05 | Fallback sem integração | Enquanto uma integração externa não estiver disponível, o sistema deverá permitir o registro manual da origem e dos dados necessários para que o fluxo interno continue funcionando. |

## 6. Rastreabilidade RU → RS (síntese)

| RU | Dependência Direta (D) | Relacionamento Complementar (R) | Síntese do escopo atendido |
| --- | --- | --- | --- |
| RU01 | RS27, RS28, RS29, RS30 | RS40 | Preservação, vínculo, busca e consulta de pareceres com registro em histórico. |
| RU02 | RS01, RS02, RS03, RS04, RS05 | RS40 | Ciclo completo de cadastro, edição, conclusão e arquivamento de demandas com auditoria. |
| RU03 | RS16, RS17, RS18, RS20, RS21 | RS19, RS26 | Controle de datas, cálculo e prorrogação de prazos, destaques de vencimento e alertas. |
| RU04 | RS09, RS10, RS11, RS12 | — | Anexação, visualização, download, metadados e vínculo estrito do dossiê digital. |
| RU05 | RS14, RS36, RS40 | — | Histórico completo de alterações de status, etapas do fluxo institucional e auditoria. |
| RU06 | RS06, RS29 | — | Localização de demandas e pareceres por filtros combinados, assunto e palavras-chave. |
| RU07 | RS22, RS23 | RS19 | Registro de solicitações de informação, destinatários e setor ou campus responsável. |
| RU08 | RS13, RS15 | RS14, RS16 | Alteração e listagem de demandas por status, com apoio de histórico e destaque visual. |
| RU09 | RS07, RS08 | — | Identificação do canal de recebimento da demanda e detalhamento dos metadados de origem. |
| RU10 | RS05, RS06, RS29, RS30 | RS27, RS28 | Consulta a demandas arquivadas e reutilização de pareceres anteriores como referência. |
| RU11 | RS22, RS24, RS25 | RS23, RS26 | Cadastro de solicitações, vinculação de respostas e consulta de pendências com alertas. |
| RU12 | RS32, RS33, RS34, RS35, RS36 | — | Tramitação entre Assessoria Jurídica, Procuradoria e Reitoria, manifestações e assinaturas. |
| RU13 | RS41* | — | Painel inicial (dashboard) com indicadores consolidados de demandas, prazos e status. |
| RU14 | RS37 | — | Cadastro de demandas de compras e licitações com itens, quantidades e requisitos do edital. |
| RU15 | RS16, RS26 | — | Alertas visuais para prazos de demandas e solicitações de informação próximos do vencimento. |
| RU16 | RS38, RS39 | — | Verificação de elegibilidade técnica das propostas e ordenação por menor preço. |
| RU17 | RS31 | — | Sugestão automatizada de pareceres ou respostas similares (evolução futura). |

## 7. Contagem conferida

- RU: 17
- RS: 41
- RNF: 9
- RD: 9
- RI: 5
- **Total: 81 requisitos.**
