# Limitações do protótipo

<<<<<<< Updated upstream
- A demonstração usa exclusivamente dados sintéticos e acesso local direto como um operador fictício da Assessoria. Autenticação, permissões por perfil, privacidade institucional, backup automatizado, recuperação operacional e alta disponibilidade dependem de uma versão institucional. O servidor escuta em `127.0.0.1`.
- A interface opera como página única com o layout e o estado compartilhados entre os módulos. `GET /api/dados` carrega um conjunto completo de registros para as consultas e filtros da demonstração. Paginação, edição por múltiplos operadores e sincronização entre abas ficam fora desta versão. Recarregue uma aba para atualizar seu conteúdo.
- E-mail e SIGAA usam origem e referência digitadas pela Assessoria. O registro de assinatura usa situação, data e, quando aplicável, cópia do arquivo final no dossiê. A interface sinaliza o registro manual e a ausência de integração automática. As interfaces externas continuam condicionadas à validação com o IFC.
- O catálogo acadêmico preserva compras e licitações (RS37–RS39, RD08–RD09) como requisitos fora da demonstração. O recorte de aceite também exclui RS36 e mantém a linha do tempo do fluxo jurídico sob RS32–RS35 e RS40. A pesquisa de pareceres é textual. Sugestões por similaridade permanecem como evolução futura (RS31).
=======
<<<<<<< Updated upstream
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
=======
- A demonstração usa exclusivamente dados sintéticos e acesso local direto como um operador fictício da Assessoria. Autenticação, permissões por perfil, privacidade institucional, backup automatizado, recuperação operacional e alta disponibilidade dependem de uma versão institucional. O servidor escuta em `127.0.0.1`.
- A interface opera como página única com o layout e o estado compartilhados entre os módulos. `GET /api/dados` carrega um conjunto completo de registros para as consultas e filtros da demonstração. Paginação, edição por múltiplos operadores e sincronização entre abas ficam fora desta versão. Recarregue uma aba para atualizar seu conteúdo.
- E-mail e SIGAA usam origem e referência digitadas pela Assessoria. O registro de assinatura usa situação, data e, quando aplicável, cópia do arquivo final no dossiê. Documento e registro de assinatura não têm vínculo direto ou indicação estruturada de assinatura (RS35, RI04). A interface sinaliza o registro manual e a ausência de integração automática. As interfaces externas continuam condicionadas à validação com o IFC.
- A busca no Banco de Pareceres é textual. O formulário de resposta à solicitação permite classificar o retorno como parecer e incluí-lo no banco. A separação conceitual documentada em RU11 e RU12 ainda tem cobertura parcial. Sugestões por similaridade permanecem futuras (RS31).
>>>>>>> Stashed changes
- A Assessoria define o prazo de cada caso. O calendário padrão considera fins de semana e as datas de `HOLIDAYS`. `ALERT_DAYS` ajusta a janela de alerta. O dia inicial fica fora da contagem e o vencimento usa a data civil de São Paulo. Alterar o calendário ou a data de recebimento preserva prazos já gravados. A prorrogação prolonga o vencimento atual. Correção que antecipe o prazo e reabertura de demanda ficam fora desta versão.
- A solicitação recebe uma resposta principal, com possibilidade de anexar documentos complementares conforme o estado da demanda. O estado arquivado de solicitação é reconhecido em consulta e bloqueia uma nova resposta. O arquivamento individual da solicitação fica fora da interface.
- `MAX_UPLOAD_MB`, `UPLOAD_EXTENSIONS` e `UPLOAD_DIR` são ajustes provisórios para os anexos locais. A verificação de formato é básica. Antivírus, OCR, indexação de conteúdo e visualização interna de documentos Office ficam fora do protótipo. Uma cópia manual dos dados deve preservar o banco e os anexos juntos, com o servidor parado.
- A carga inicial calcula datas relativas na primeira execução. Para reensaiar, `npm.cmd run db:reset` restaura o conjunto de demonstração e descarta o conteúdo do banco e da pasta de anexos configurados. Limite esse comando a dados sintéticos.
<<<<<<< Updated upstream
=======
>>>>>>> Stashed changes
>>>>>>> Stashed changes
