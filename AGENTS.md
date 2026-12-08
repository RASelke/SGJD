# Instruções permanentes para agentes — SGDJ

## Missão
Construir e validar um protótipo web demonstrável para o Sistema de Gestão de Demandas Jurídicas do IFC, seguindo a documentação deste pacote.

## Ordem de autoridade das informações
1. Instruções explícitas mais recentes do usuário e do professor, quando incluídas neste contexto.
2. `referencias/Documento_Base_SGDJ_AV3.docx` e os requisitos transcritos em `docs/01_REQUISITOS_COMPLETOS.md`.
3. `referencias/Matriz_Requisitos_RU_RS.xlsx` para a relação RU × RS.
4. `referencias/Diagrama_Classes_Rascunho.png` apenas como desenho preliminar, sujeito às correções de `docs/03_MODELO_DE_DADOS.md`.
5. As decisões de protótipo propostas nos arquivos Markdown. Elas são escolhas de implementação para tornar a demonstração coerente, não novas regras institucionais aprovadas.

Se duas fontes divergirem, não esconda a divergência: siga a fonte de maior prioridade e registre a decisão em `docs/DECISOES_TECNICAS.md` no repositório criado.

## Regras de execução
- Leia todos os arquivos de `docs/` antes de implementar.
- Leia o DOCX e examine o diagrama de classes preliminar quando a ferramenta permitir.
- Inspecione o repositório existente antes de criar, substituir ou apagar arquivos.
- Se o repositório já tiver tecnologia e código úteis, preserve-os e adapte a solução. Não reescreva tudo sem necessidade.
- Se o repositório estiver vazio, adote a arquitetura recomendada em `docs/06_ARQUITETURA_E_STACK.md`.
- Não pare após criar um plano ou um esqueleto. Implemente o protótipo funcional na mesma execução.
- Não pergunte ao usuário por detalhes que possam ser tratados como configuração provisória. Use as decisões explícitas em `docs/09_PREMISSAS_E_PENDENCIAS.md` e documente limitações.
- Toda a interface e toda a documentação de uso da aplicação devem estar em português brasileiro.
- Use exclusivamente dados fictícios de demonstração. Não use dados jurídicos, pessoais ou institucionais reais.
- Não invente integrações. E-mail, SIGAA e assinatura externa devem funcionar por registro manual no protótipo, com indicação clara de que a integração automática não está configurada.
- Não implemente a busca automática de pareceres semelhantes (RS31); está identificada como evolução futura.
- Não implemente tomada de decisão jurídica nem escolha automática de vencedor de licitação. A análise de propostas apenas registra elegibilidade e ordena preços conforme os requisitos.
- Não deixe botões sem ação. Toda ação visível deve funcionar ou estar claramente desabilitada e identificada como fora do protótipo.
- Registre no histórico toda operação relevante de criação, atualização, alteração de status, inclusão de documento, solicitação, resposta, encaminhamento, prazo e avaliação de proposta.
- Não apague definitivamente demandas nem registros históricos. Use conclusão/arquivamento ou exclusão lógica quando apropriado.
- Não armazene senhas em texto puro. A autenticação real não é requisito confirmado para este protótipo.
- Mantenha os identificadores RU, RS, RNF, RD e RI nos comentários, documentação de rastreabilidade ou testes quando forem úteis.

**Escopo da demonstração atual.** O módulo de compras e licitações está fora do protótipo. As orientações específicas desse módulo permanecem como referência acadêmica.

## Qualidade mínima
- Código organizado por responsabilidade e com tipos explícitos.
- Validação de formulários no cliente e no servidor, quando houver backend.
- Mensagens claras para sucesso, validação, ausência de dados e falhas.
- Estados de carregamento, vazio e erro nas telas importantes.
- Interface responsiva, acessível por teclado e sem depender somente de cores para indicar status.
- Persistência real dos registros e anexos no ambiente local do protótipo.
- Seed com dados sintéticos suficientes para demonstrar cada módulo.
- Executar lint, verificação de tipos, testes e build; corrigir erros encontrados.
- Se houver ferramenta de navegação/browser, testar os fluxos e capturar evidências em desktop e mobile.

## Uso das skills locais
Consulte e aplique as skills em `.agents/skills/`:
- `requirements-to-prototype`: leitura, priorização e rastreabilidade de requisitos.
- `domain-modeling`: modelo de dados, estados, relacionamentos e integridade.
- `ui-prototype`: layout, navegação, formulários e acessibilidade.
- `fullstack-prototype`: implementação funcional e persistência local.
- `qa-validation`: testes funcionais e revisão final.

## Entrega obrigatória do agente
Ao concluir, atualize ou crie:
- `README.md` com instalação, comandos e acesso à demonstração.
- `docs/IMPLEMENTACAO_RASTREABILIDADE.md` com RS01–RS41 classificados como implementado, parcial, futuro ou fora do protótipo, indicando telas/serviços/testes.
- `docs/ROTEIRO_DE_DEMONSTRACAO.md` com uma sequência de apresentação ao professor.
- `docs/LIMITACOES_DO_PROTOTIPO.md` com integrações simuladas, regras ainda configuráveis e limitações conhecidas.
- Testes automatizados ou, se o ambiente não permitir, uma lista verificável de testes manuais executados.

Na resposta final, informe como executar, o que foi implementado, testes executados, limitações e arquivos principais. Não diga que algo foi testado se não foi executado.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
