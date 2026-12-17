# Inventário do ReversaShip 0.1.36

🟢 CONFIRMADO pelo manifesto e pela árvore desta cópia. O produto é uma interface Windows Electron. O motor Reversa de Sandeco Macedo tem versão própria (1.3.7). As pastas de instalação do motor ficam fora da contagem.

| Área | Responsabilidade |
|---|---|
| app | index.html, workspace.js, auxiliares da interface, estilos, ícones e documento isolado para diagramas |
| desktop | main.cjs, preload.cjs, persistência, sessões, integrações e utilitário Python |
| desktop/interpreter | classificação, decisões, menus e turnos |
| scripts | preparação de distribuição e três replays |
| test | contratos sintéticos e 22 arquivos de testes, incluindo a suíte com janela |

A extração original examinou 72 arquivos nos quatro diretórios. A recuperação posterior de 19 arquivos de testes trouxe o total para 91. São 69 arquivos CJS, 14 JS, dois HTML e um de cada tipo CSS, PY, PS1, MD, ICO e PNG. A raiz da seleção contém os manifestos npm, .npmrc, .gitignore, README.md e CREDITOS.md. Nenhum pipeline CI, Compose de execução desta cópia, DDL ou migração de banco foi identificado. A interface pode administrar ambientes Compose de projetos.

**Revisão editorial** · O comando `npm start` abre o Electron. O comando `npm test` seleciona 21 arquivos de teste sem janela. A suíte separada `npm run test:desktop` usa o arquivo recuperado `test/desktop.test.cjs`. O comando `npm run dist` prepara o GitHub CLI com PowerShell e gera o instalador NSIS x64. O [roteiro de testes](../README.md#como-testar-no-windows) separa as rodadas e seus limites.

A análise agrupa as funções em projetos, tarefas, trabalho, documentação e integrações. Casa de máquinas integra o acompanhamento do trabalho.