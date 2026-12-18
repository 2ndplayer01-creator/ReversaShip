# ReversaShip 0.2.2

## Tutorial que acompanha a tela do app

Os fluxos principais mantêm o layout, as dimensões dos cards e a área de rolagem do aplicativo. O tutorial destaca só os cards visíveis. O cursor se move de forma contínua e abre **Mais fluxos** pelo próprio controle do app.

Em todas as cenas da calculadora, o cursor clica no controle visível **Abrir calculadora** e a calculadora aparece em uma moldura com o ReversaShip visível ao fundo. O tutorial mostra a soma antes e depois da correção. Após **Enviar resposta**, o app continua ao fundo durante a conferência do percentual (200 × 10% = 20), antes de **Preparar deploy**. O deploy e o mini navegador do servidor são fictícios e funcionam sem acesso à rede. A demonstração não inicia servidor nem usa o projeto real do usuário. Com movimento reduzido, os estados são apresentados sem a animação do cursor.

## Peça ao seu agente pra preparar a conexão MCP local

O usuário pede a um agente com acesso ao computador que prepare a conexão de um cliente MCP local compatível para um único projeto local já cadastrado. O agente confirma com o usuário a pasta exata e verifica a conexão consultando o projeto sem iniciar tarefas. Não há botão novo no ReversaShip. A conexão com uma Dot pessoal na nuvem não foi validada.

Só o helper de configuração do MCP requer Node.js 24. A instalação normal do app dispensa esse requisito. O helper não abre túnel, não publica porta e não encerra o app à força.

Veja o [guia para o agente](../mcp-local.md) e a [receita de configuração](../mcp-agent-setup.json). O Reversa permanece como executor das tarefas.

## Pacotes

A mesma revisão gera o instalador Windows x64 e o AppImage Linux x64. Veja [como rodar a partir do código](../README.md#rodar-pelo-código) ou [baixar a versão](https://github.com/2ndplayer01-creator/ReversaShip/releases/latest).
