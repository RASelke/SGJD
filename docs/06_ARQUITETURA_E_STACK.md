# Arquitetura e stack recomendadas para o protótipo

## 1. Princípio

A documentação acadêmica descreve uma aplicação web em camadas e não fixa linguagem, framework, SGBD ou provedor. Portanto, as escolhas abaixo são **recomendações técnicas para a construção do protótipo**, não decisões institucionais presentes nos requisitos.

Se já existir um repositório com stack funcional, o agente deve inspecioná-lo e preservá-lo quando razoável. Se o repositório estiver vazio, usar a stack abaixo.

## 2. Stack sugerida

- **Aplicação:** Next.js com App Router e TypeScript.
- **UI:** React, Tailwind CSS e componentes acessíveis (shadcn/ui ou componentes equivalentes consistentes).
- **Ícones:** Lucide React.
- **Gráficos:** Recharts, apenas para indicadores do Dashboard.
- **Formulários/validação:** React Hook Form e Zod, ou solução tipada equivalente.
- **Persistência local:** SQLite com Prisma ORM.
- **Arquivos:** armazenamento local em diretório não público (`storage/uploads`) com metadados no SQLite e rota controlada para download/visualização.
- **Testes:** Vitest para lógica e Playwright para fluxos de interface, quando disponíveis.
- **Gerenciador:** npm, a menos que o repositório existente já use outro.

Essa combinação permite executar a aplicação localmente sem depender de contas de nuvem ou credenciais externas.

## 3. Organização de código sugerida

- `app/`: páginas e rotas.
- `components/`: layout, componentes de interface e formulários.
- `features/demandas/`: lógica de demanda.
- `features/solicitacoes/`: solicitações e respostas.
- `features/fluxo-juridico/`: encaminhamentos e assinatura.
- `features/pareceres/`: banco e pesquisa.
- `features/compras/`: processos, itens, critérios e propostas.
- `features/dashboard/`: indicadores.
- `lib/`: validações, datas, formatação, utilitários e contexto de sessão demo.
- `prisma/`: schema, migrations e seed.
- `storage/uploads/`: anexos locais (não publicar em repositório; adicionar ao `.gitignore`).
- `docs/`: documentação de implementação e teste.

A IA pode adaptar os diretórios ao padrão estabelecido pelo repositório, desde que preserve separação de responsabilidades.

## 4. Camadas e responsabilidades

1. **Interface:** coleta dados, apresenta estados e envia ações.
2. **Aplicação/serviços:** valida regras, calcula prazo, aplica transições e gera eventos de histórico.
3. **Persistência:** acessa o SQLite via Prisma.
4. **Armazenamento de arquivos:** salva conteúdo binário fora do banco e mantém metadados/relação no banco.

Não colocar regras de prazo, elegibilidade ou status apenas em componentes visuais. A lógica deve ficar em funções/serviços que possam ser testados.

## 5. Persistência e transações

- Usar SQLite local para que o protótipo mantenha dados após reiniciar.
- Criar migrations e seed idempotente.
- Ao criar ou alterar demanda, solicitação, resposta, prazo, encaminhamento ou avaliação, persistir a alteração e o evento de histórico na mesma transação quando possível.
- Gerar identificador de demanda com unicidade garantida no banco, não somente no navegador.
- Não hard-delete de demandas, respostas e eventos históricos.
- Não commitar anexos pessoais; usar somente arquivos fictícios de demonstração.

## 6. Sessão e identidade do usuário

RNF01 e RNF02 são propostos para validação. Para este protótipo:

- Não exigir configuração de provedor institucional.
- Disponibilizar acesso de demonstração como “Usuário da Assessoria Jurídica”.
- Registrar esse usuário fictício nos eventos.
- Não implementar senha real, reset de senha ou papéis institucionais sem necessidade. Se for exibida uma tela de entrada, usar botão “Acessar demonstração”, não coletar credenciais reais.

## 7. Integrações externas

Não integrar automaticamente e-mail, SIGAA ou assinatura eletrônica.

- E-mail/SIGAA: guardar canal de origem, identificador externo, assunto, remetente e observações inseridas manualmente, quando disponíveis.
- Assinatura: guardar status/data e permitir anexar ou referenciar o arquivo final assinado.
- Mostrar no contexto apropriado “Registro manual — integração automática não configurada”.
- Não criar chamadas fictícias a APIs externas nem credenciais placeholder que aparentem funcionamento.

## 8. Datas e prazos

- Distinguir data sem horário (recebimento, data-limite) de data/hora de eventos.
- Persistir timestamps de auditoria em formato consistente e exibi-los no fuso `America/Sao_Paulo`.
- Implementar unidade de prazo `CORRIDOS` e `UTEIS`.
- Para dias úteis, excluir fins de semana e feriados informados em configuração local. Como o calendário institucional não foi definido, não inserir automaticamente lista de feriados como se fosse oficial.
- Permitir que a equipe configure dias/feriados no ambiente do protótipo ou registre a data limite manualmente com explicação.
- Atraso é derivado da data limite e do estado da demanda; não persistir `ATRASADA` como estado que substitui a etapa.

## 9. Arquivos

- Nome de armazenamento deve ser gerado pelo sistema, sem confiar no nome recebido.
- Guardar nome original, MIME, tamanho, data/hora e autor fictício.
- Validar tipo e tamanho através de configuração central. Os limites adotados são defaults técnicos do protótipo, não regra institucional.
- Não servir caminhos arbitrários do filesystem.

## 10. Comandos e experiência de execução

O agente deve fornecer scripts simples e documentados, por exemplo:

- `npm install`
- `npx prisma migrate dev`
- `npm run db:seed`
- `npm run dev`
- `npm run test` (se implementado)
- `npm run lint`
- `npm run build`

O `README.md` gerado no repositório deve incluir pré-requisitos, configuração, comandos e URL local.

## 11. Não objetivos técnicos

- Não implantar em cloud ou infraestrutura do IFC.
- Não criar autenticação institucional.
- Não construir sistema de e-mail ou mensageria.
- Não chamar LLM/API para interpretar pareceres, documentos ou propostas.
- Não implementar busca semântica de similaridade (RS31).
- Não otimizar prematuramente para escala institucional ou alta disponibilidade.
