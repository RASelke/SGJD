# Roteiro de demonstração do SGDJ em 8 a 12 minutos

## Preparar o ensaio no Windows

Com as dependências instaladas conforme o [README](../README.md), encerre o servidor local e execute na raiz do projeto no PowerShell.

<<<<<<< Updated upstream
=======
<<<<<<< Updated upstream
Evidências automatizadas e seus limites estão em `docs/VALIDACAO_EXECUTADA.md`. Capturas de demonstração ficam em `docs/evidencias/`.
=======
>>>>>>> Stashed changes
```powershell
npm.cmd run db:reset
npm.cmd run build
npm.cmd start
```

O reset descarta o banco e os anexos configurados e recarrega apenas os cenários fictícios. Use o comando em uma base de demonstração. Abra [o painel local](http://127.0.0.1:3000) como Usuário de demonstração da Assessoria Jurídica. Separe um arquivo TXT de teste com uma frase fictícia. Para criá-lo, abra outro PowerShell e execute `'Arquivo fictício para a apresentação acadêmica.' | Set-Content -LiteralPath "$env:TEMP/sgdj-demo.txt" -Encoding utf8`.

## Apresentar ao professor

1. **Painel e filtros · 1 minuto.** Confira oito demandas, cinco em acompanhamento, uma próxima do prazo, uma atrasada e uma solicitação pendente. Abra os cartões **Próximas do vencimento** e **Demandas atrasadas** para ver cada filtro aplicado à lista. Pesquise `minuta` para localizar DMD-0001, **Análise de minuta de termo de cooperação**. Mostre em DMD-0002 que o rótulo de prazo atrasado convive com a etapa **Aguardando Procuradoria**.
2. **Cadastrar e editar · 2 minutos.** Em **Nova demanda**, use o assunto `Consulta fictícia para apresentação`, descrição de teste, origem E-mail, detalhes de origem fictícios e recebimento de hoje. Informe dois dias corridos para o prazo inicial, cadastre e anote o código gerado. Use **Editar informações da demanda** para ajustar a descrição. Em **Documentos**, anexe o TXT e experimente **Abrir** e **Baixar**.
3. **Conferir a prorrogação · 1 minuto.** Abra a DMD-0003, **Consulta sobre registro de atividade de extensão**, na aba **Visão geral**. Confira o prazo **Vigente** já cadastrado. Em **Prorrogar prazo**, informe cinco dias úteis e a justificativa `Prorrogação fictícia para a demonstração`. O novo prazo parte do limite vigente. A tabela mostra as versões **Vigente** e **Anterior**.
<<<<<<< Updated upstream
4. **Solicitar informação e registrar resposta · 2 minutos.** Na demanda recém-criada, vá a **Solicitações e respostas** e abra **Nova solicitação de informação**. Preencha assunto, conteúdo, destinatário fictício e data de envio. Defina o retorno para amanhã para mostrar o aviso de prazo na lista de pendentes. Abra a solicitação e registre uma resposta de tipo **Outra**, com assunto, resumo e data de hoje. A condição passa a **Respondida / concluída**. Para mostrar um exemplo com anexo já carregado, abra a solicitação da DMD-0005.
5. **Registrar assinatura em ferramenta externa · 2 minutos.** Abra a DMD-0006, **Revisão documental aguardando assinatura**, e mostre na aba **Fluxo jurídico** o encaminhamento à Procuradoria, a manifestação, o encaminhamento à Reitoria e o registro **Aguardando**. Abra **Registrar etapa do fluxo jurídico** e escolha **Situação da assinatura**. Use a data de hoje, participante `Reitoria de demonstração`, observação fictícia e **Assinada externamente**. A demanda volta à Assessoria e a linha do tempo conserva o registro anterior. Mostre o aviso de registro manual. O encerramento é uma ação da Assessoria.
=======
4. **Solicitar informação e registrar resposta · 2 minutos.** Na demanda recém-criada, vá a **Solicitações e respostas** e abra **Nova solicitação de informação**. Preencha assunto, conteúdo, destinatário fictício e data de envio. Defina o retorno para amanhã para mostrar o aviso de prazo na lista de pendentes. Abra a solicitação e registre uma resposta de tipo **Outra**, com assunto, resumo e data de hoje. A condição passa a **Respondida / concluída**. Mostre o vínculo do retorno informacional com a solicitação (RU11). Para mostrar um exemplo com anexo já carregado, abra a solicitação da DMD-0005.
5. **Registrar assinatura em ferramenta externa · 2 minutos.** Abra a DMD-0006, **Revisão documental aguardando assinatura**, e mostre na aba **Fluxo jurídico** o encaminhamento à Procuradoria, a manifestação, o encaminhamento à Reitoria e o registro **Aguardando**. Abra **Registrar etapa do fluxo jurídico** e escolha **Situação da assinatura**. Use a data de hoje, participante `Reitoria de demonstração`, observação fictícia e **Assinada externamente**. A demanda volta à Assessoria e a linha do tempo conserva o registro anterior. Mostre o aviso de registro manual. Identifique a assinatura como parte da resposta formal da demanda (RU12). A cópia assinada pode ser anexada ao dossiê. O vínculo com o registro da assinatura é uma limitação da versão local. O encerramento é uma ação da Assessoria.
>>>>>>> Stashed changes
6. **Pesquisar pareceres · 1 minuto.** No **Banco de pareceres**, pesquise `orientação`, selecione o tipo **Orientação administrativa** e abra **Orientação sobre organização documental**. Mostre o TXT e o vínculo com DMD-0004, já concluída. Para cadastrar um novo parecer, escolha uma demanda, informe assunto, tipo de processo, palavras-chave, autor e resumo fictícios. Use o detalhe para anexar o documento. RS31 fica como evolução futura.
7. **Auditoria e encerramento · 1 a 2 minutos.** Na demanda criada durante o ensaio, abra **Histórico** e veja autor, data/hora e operações registradas. Na **Visão geral**, use **Alterar situação / concluir / arquivar** e selecione **Concluída** com justificativa e confirmação. Localize a demanda concluída na lista, depois arquive-a com justificativa e confira que o dossiê permanece consultável. Volte ao Painel para observar os indicadores atualizados.

As [evidências de desktop e mobile](VALIDACAO_EXECUTADA.md#evidências) mostram os registros disponíveis após a carga inicial.
<<<<<<< Updated upstream
=======
>>>>>>> Stashed changes
>>>>>>> Stashed changes
