# ReversaShip 0.2.1

## Windows e Linux

A mesma base roda nos dois sistemas. Use `npm ci` e `npm start` para rodar pelo código. O empacotamento usa `npm run dist` em cada plataforma e gera o instalador NSIS x64 no Windows ou o AppImage nativo no Linux. Os arquivos publicados para esta versão são Windows x64 e Linux x64. Veja [empacotamento e publicação](../manutencao.md).

Na primeira abertura, o aplicativo detecta o sistema e sugere `C:\Projetos` ou `~/Projetos`. Uma pasta já configurada não é movida nem substituída. O aplicativo usa o Codex oficial da plataforma e mantém o Reversa 1.3.7, sem alterar seu motor.

## MCP local

O [MCP opcional](../mcp-local.md) usa HTTP no endereço de loopback, autentica por token e serve um único projeto previamente escolhido. O cliente pode identificar esse projeto, pedir o fluxo **Documentar o app** e consultar o estado do pedido. Também pode listar as rotas nativas, preparar rascunhos de correção ou função e consultar metadados de tarefas do projeto autorizado. O início da documentação exige aprovação na janela do ReversaShip; as decisões posteriores continuam no app. Veja o [contrato do operador externo](../docs-mcp-operador.md).

Nos rascunhos de correção e função, o contexto pode ser levado ao campo de relato editável após início manual. O cliente usa o mesmo identificador para acompanhar o pedido, sem receber o texto da sessão.

Em dúvidas de texto elegíveis, o agente externo pode acionar **Me ajude a responder** uma vez por pergunta. A sugestão aparece no painel nativo; o cliente recebe só o estado. Se a dúvida persistir, o agente pede à pessoa a decisão que falta. Nenhuma resposta é enviada pelo MCP.

O servidor MCP não permite que o cliente execute comandos, leia arquivos do projeto ou faça deploy. Não é iniciado por padrão e não abre um túnel.

## Tutorial da calculadora

A Casa de Máquinas do tutorial usa o mesmo circuito visual do app, com agentes e dados fictícios. Nos testes da calculadora, um mini navegador abre sobre a tela: cursor, endereço local ou servidor de exemplo e resultado visível. As cenas não acessam rede, não iniciam deploy e não usam dados do projeto aberto.
