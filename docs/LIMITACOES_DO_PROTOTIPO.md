# Limitações do protótipo

- Entrega acadêmica de protótipo descartável; não é sistema institucional homologado.
- Somente dados sintéticos. O acesso é aberto no modo de demonstração; não inserir dados pessoais, documentos jurídicos ou credenciais reais.
- Não há autenticação, perfis institucionais, SSO, criptografia operacional, backup automático ou alta disponibilidade. RNF01, RNF02, RNF03, RNF05, RNF07, RNF08 e RNF09 precisam de validação para uma versão institucional. Os controles locais não constituem garantia desses atributos.
- E-mail, SIGAA e assinatura externa são registros manuais, com indicação na interface. RI01/RI02/RI04 não possuem integração automática. RI05 é atendido pelo fluxo manual.
- RS31/RU17 são evolução futura: nenhuma busca semântica, sugestão automática ou interpretação jurídica é executada.
- Compras registram avaliações humanas e ordenam preços elegíveis; não escolhem vencedor, adjudicam, contratam ou contatam fornecedor.
- Sem calendário oficial. `HOLIDAYS`, `ALERT_DAYS`, `MAX_UPLOAD_MB`, `UPLOAD_EXTENSIONS` e `UPLOAD_DIR` são configurações técnicas provisórias. Mudanças de feriados não recalculam prazos anteriores. Para corrigir prazo, registrar uma nova versão com justificativa.
- O dia inicial é excluído; prazos vencem no fim da data civil e alertas usam o dia em São Paulo. A regra deve ser validada para cada tipo de processo real.
- Prorrogação precisa aumentar a data limite. Correção para prazo anterior, reabertura de demanda e arquivamento individual de solicitação não têm operações nesta versão. O estado ARQUIVADA de solicitação é reconhecido e bloqueia respostas.
- Cada solicitação tem uma resposta principal. Complementos documentais podem ser adicionados posteriormente, sem substituir a resposta original.
- Participantes, fornecedores e contatos são cadastros simples. A criação de contato sem demanda não gera evento de dossiê; seu uso em uma solicitação fica auditado.
- Anexos ficam no disco local. A verificação de assinatura é básica; não há antivírus, OCR, extração de texto ou visualizador Office. DOCX/XLSX dependem de software do computador. Os bytes e o SQLite devem ser copiados juntos se for feita uma cópia manual, com a aplicação parada.
- As consultas carregam um conjunto pequeno de dados para a demonstração. Paginação, testes de carga, múltiplos operadores concorrentes e sincronização entre janelas não foram implementados. Para atualizar outra janela, recarregar a página.
- O seed não redefine nem duplica registros. Para nova demonstração com datas relativas atualizadas, usar outro `DATABASE_URL` e outro diretório de uploads; preservar o banco anterior.
- O servidor é iniciado em `127.0.0.1`. Não foi realizada implantação externa nem integração com infraestrutura do IFC.
