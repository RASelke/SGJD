# Guia rápido de uso — construir o protótipo com uma única solicitação

## Executar a demonstração local

Use Node.js 22.16 ou superior compatível e execute os comandos na raiz do projeto.

No PowerShell

```powershell
npm.cmd ci --include=optional
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run dev
```

No bash

```bash
npm ci --include=optional
npm run db:migrate
npm run db:seed
npm run dev
```

Abra [a demonstração](http://127.0.0.1:3000). Para personalizar a configuração local, copie `.env.example` para `.env` caso ainda não exista. Para refazer a carga de demonstração, encerre o servidor e execute `npm.cmd run db:reset` no PowerShell ou `npm run db:reset` no bash. O reset descarta o banco e os anexos configurados dentro de `storage/` e carrega os dados fictícios novamente.

## Objetivo

Entregar à IA de programação contexto suficiente para construir o protótipo do Sistema de Gestão de Demandas Jurídicas sem depender de vários prompts de refinamento.

## O que fazer

1. **Extraia** `SGDJ_Kit_IA_Prototipo.zip`.
2. **Abra a pasta extraída** no agente de programação que terá permissão para ler/editar arquivos e executar comandos.
3. Caso exista um repositório de código separado, copie os arquivos deste kit para dentro dele, preservando o código existente. Se ainda não existe repositório, use a pasta do kit como diretório inicial do projeto.
4. Confirme que o agente consegue ler `AGENTS.md`, `PROMPT_UNICO.md`, `docs/` e `.agents/skills/`.
5. **Cole somente o conteúdo de `PROMPT_UNICO.md` uma vez.** Não precisa enviar prompts de cada módulo.
6. Permita que a IA execute a instalação, migrations, seed, aplicação e testes. Ela deve construir, não apenas responder com um plano.

## O que a IA deve entregar

- aplicação web com navegação em português brasileiro;
- persistência local de dados e anexos fictícios;
- Dashboard, Demandas, Solicitações, Fluxo Jurídico, Pareceres, Compras/Licitações e Histórico;
- fluxos principais funcionais;
- dados sintéticos para demonstração;
- instruções de execução;
- testes e rastreabilidade de requisitos;
- documentação de limitações.

## Arquivos que acompanham a especificação

- `referencias/Documento_Base_SGDJ_AV3.docx`: documento acadêmico revisado.
- `referencias/Matriz_Requisitos_RU_RS.xlsx`: planilha com requisitos e matriz RU × RS.
- `referencias/Diagrama_Classes_Rascunho.png`: diagrama de classes preliminar para análise e correção.
- `referencias/Codigos_PlantUML_Referencia.zip`: códigos de diagramas de atividade e sequência usados como referência.

## Sobre as skills

As cinco skills locais em `.agents/skills/` ensinam a IA a trabalhar com requisitos, domínio, UI, implementação full-stack e QA. Um agente compatível pode carregá-las como skills. Caso não tenha suporte automático, `AGENTS.md` e `PROMPT_UNICO.md` determinam que elas sejam lidas e seguidas.

## Cuidados antes de enviar

- Não inclua bases de dados reais da Assessoria Jurídica.
- Não inclua documentos jurídicos reais.
- Não forneça senhas, tokens ou credenciais do IFC.
- Se já houver código iniciado, faça uma cópia de segurança antes de pedir alterações grandes.
- O protótipo deve ser entendido como demonstração acadêmica, não como sistema pronto para uso institucional.
