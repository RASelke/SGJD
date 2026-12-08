# Roteiro de demonstração — 8 a 12 minutos

Preparação: seguir o README; aplicar migração e seed; iniciar em `http://127.0.0.1:3000`. Usar apenas texto e arquivo fictícios. O operador já é o “Usuário de demonstração — Assessoria Jurídica”.

1. **Painel · 1 minuto.** Mostrar os totais calculados, uma demanda atrasada e outra próxima do vencimento. Abrir distribuição por etapa. Explicar que atraso não substitui a etapa institucional.
2. **Demandas · 1 minuto.** Abrir Demandas, pesquisar por “minuta”, filtrar origem e limpar. Consultar DMD-0004 concluída para mostrar preservação do conhecimento.
3. **Cadastro · 1 minuto.** Nova demanda: assunto “Consulta fictícia para apresentação”, descrição genérica, origem E-mail e recebimento de hoje. Definir prazo de dois dias corridos e salvar. Mostrar o código gerado. Abrir “Editar informações” e alterar descrição.
4. **Dossiê e prazo · 1 minuto.** Na aba Documentos, anexar um TXT fictício e usar Abrir/Baixar. Em Visão geral, “Prorrogar prazo”: cinco dias úteis a partir do limite vigente e justificativa fictícia. Mostrar as duas versões do prazo.
5. **Solicitação e resposta · 2 minutos.** Na aba Solicitações e respostas, criar solicitação para um contato de demonstração. É possível cadastrar novo contato sem criar login. Abrir a solicitação, registrar resposta de tipo Outra com resumo fictício e data atual. Mostrar “Respondida / concluída”, vínculo com demanda e solicitação e anexar documento à resposta.
6. **Fluxo jurídico · 2 minutos.** Na mesma demanda, abrir Fluxo jurídico e registrar sucessivamente Procuradoria, manifestação, Reitoria e assinatura com situação Assinada externamente. Preencher participante fictício, data atual e observações em cada etapa. Apontar o aviso de registro manual e a linha do tempo. A assinatura não encerra automaticamente a demanda.
7. **Pareceres · 1 minuto.** No Banco de pareceres pesquisar “orientação”, filtrar tipo de processo e abrir o parecer e seu TXT. Para novo registro, escolher demanda, informar assunto, palavras-chave, tipo e resumo fictícios; anexar o documento no detalhe. Similaridade automática é futura.
8. **Compras · 1 a 2 minutos.** Abrir DEMO-COMPRA-001, conferir item, requisitos e quatro propostas. Fornecedor Delta tem preço menor, mas não atende à garantia e fica fora da classificação. Registrar/revisar avaliação manual; marcar atendimento à garantia e observar Delta entrar no ranking. Desativar destaque das três menores para demonstrar a configuração. Não existe escolha automática de vencedor.
9. **Histórico e encerramento · 1 minuto.** Voltar à demanda criada, mostrar todos os eventos e seus autores/datas. Concluir com motivo, confirmar e localizar a demanda concluída. Arquivar com justificativa e consultar novamente. Voltar ao painel para mostrar os indicadores atualizados.

Evidências automatizadas e seus limites estão em `docs/VALIDACAO_EXECUTADA.md`. Capturas de demonstração ficam em `docs/evidencias/`.
