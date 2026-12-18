# ReversaShip 0.2.1

## Windows e Linux

A mesma base roda nos dois sistemas. Use `npm ci` e `npm start` para rodar pelo código. O empacotamento usa `npm run dist` em cada plataforma e gera o instalador NSIS x64 no Windows ou o AppImage nativo no Linux. Os arquivos publicados para esta versão são Windows x64 e Linux x64. Veja [empacotamento e publicação](../manutencao.md).

Na primeira abertura, o aplicativo detecta o sistema e sugere `C:\Projetos` ou `~/Projetos`. Uma pasta já configurada não é movida nem substituída. O aplicativo usa o Codex oficial da plataforma e mantém o Reversa 1.3.7, sem alterar seu motor.

## MCP local

O [MCP opcional](../mcp-local.md) usa HTTP no endereço de loopback, autentica por token e serve um único projeto previamente escolhido. O cliente pode identificar esse projeto, pedir o fluxo **Documentar o app** e consultar o estado do pedido. Também pode listar as rotas nativas, preparar rascunhos de correção ou função e consultar metadados de tarefas do projeto autorizado. O início da documentação exige aprovação na janela do ReversaShip; as decisões posteriores continuam no app. Veja o [contrato do operador externo](../docs-mcp-operador.md).

O servidor MCP não permite que o cliente execute comandos, leia arquivos do projeto ou faça deploy. Não é iniciado por padrão e não abre um túnel.
