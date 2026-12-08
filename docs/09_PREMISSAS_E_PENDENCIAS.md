# Premissas, decisões provisórias e pontos ainda não confirmados

## 1. O que está definido pela documentação

- O produto é um sistema web para apoiar a Assessoria Jurídica.
- O ator principal é o Usuário da Assessoria Jurídica.
- O sistema deve cobrir demandas, origem, documentos, status, prazos, solicitações/respostas, pareceres, fluxo institucional, compras/licitações, histórico e Dashboard.
- Os requisitos RS01–RS41 e as regras RD01–RD09 estão descritos em `01_REQUISITOS_COMPLETOS.md`.
- E-mail, SIGAA e assinatura externa dependem de validação técnica; existe fallback manual (RI05).
- RS31 é evolução futura.
- A metodologia acadêmica é protótipo descartável.
- O professor aceita a entrega de um protótipo.

## 2. Decisões provisórias para o protótipo

Estas decisões servem para o agente entregar uma aplicação coerente sem interromper o trabalho. Devem ficar documentadas e fáceis de alterar.

| Tema | Decisão provisória | Motivo/limite |
|---|---|---|
| Tecnologia | Next.js + TypeScript + Tailwind + Prisma + SQLite, se repositório vazio | Stack local simples, sem serviço externo |
| Acesso | Usuário fictício único da Assessoria Jurídica, sessão de demonstração | Autenticação/perfis reais são propostos para validação |
| Participantes externos | Procurador, Reitor, setores e campi são contatos/participantes, não contas de login | A documentação não os define como operadores do sistema |
| Origem | Modelar `Pedido` como `OrigemDemanda`/Canal de Origem | Valores do enum são canais de recebimento |
| Atraso | Calculado pelo prazo; não substitui o estado/etapa | Evita confundir condição temporal com fluxo institucional |
| Conclusão/arquivo | Incluir estados `CONCLUIDA` e `ARQUIVADA` | Necessários para cumprir RS05 |
| Parecer | Tratar como `Resposta` com tipo `PARECER` e metadados de pesquisa | Evita duplicar conteúdo do parecer no protótipo |
| Cancelamento | Modelar como status, não como tipo de resposta | Corrige ambiguidade do enum preliminar |
| Feriados | Calendário configurável inicialmente sem feriados presumidos | Abrangência institucional ainda não definida |
| Limite de anexos | Usar limite técnico configurável e documentar o valor default | Formatos/tamanho ainda não foram definidos |
| Compras | Elegibilidade calculada apenas a partir das avaliações manuais de requisitos obrigatórios | Não usar IA para avaliar propostas |
| Integrações | Registro manual e indicação “integração não configurada” | API/credenciais não estão disponíveis/confirmadas |

## 3. Pontos a validar com professor/usuário antes de uma versão institucional

1. Quais perfis de usuário e permissões realmente existirão?
2. Quais feriados devem ser considerados em prazos de dias úteis (nacionais, estaduais, municipais, calendário IFC)?
3. Quais tipos de demanda utilizam prazo de 10 dias úteis e quais admitem prorrogação?
4. Existe API ou mecanismo de integração do e-mail institucional?
5. Existe API ou mecanismo de integração do SIGAA?
6. Como funciona a assinatura do Reitor e qual plataforma deve ser considerada?
7. Quais formatos e tamanhos máximos de anexos serão aceitos?
8. Qual será a política institucional de armazenamento, backup e recuperação?
9. Em quais processos se aplica a identificação das três propostas elegíveis de menor preço?
10. O modelo de parecer como tipo de resposta atende ao fluxo real ou deve ser uma entidade independente?

## 4. Limites explícitos da demonstração

- Não usar dados reais de processos, pessoas, documentos ou fornecedores.
- Não afirmar que existe autenticação, criptografia operacional, backup ou controle de acesso de produção apenas porque a interface tem controles visuais.
- Não afirmar integração com serviços institucionais.
- Não afirmar que o sistema analisa juridicamente documentos ou escolhe vencedor de licitação.
- Não implementar RS31.
- Não esconder as decisões provisórias; exibir limitações no README e na documentação da aplicação.
