# Inventário do ReversaShip 0.1.36

> **Atualização 0.2.3** · As contagens abaixo registram a extração original. O [mapa atual](../test/medallion-suites.json) inclui 46 suítes, com uma em Ouro, 36 em Prata e nove em Bronze. O [replay](../scripts/test-tour-desktop.cjs) roda separadamente. Os [controles negativos](../test/medallion-controls.cjs) são uma verificação adicional da sensibilidade dos testes.

🟢 CONFIRMADO pelo manifesto e pela árvore desta cópia. O produto é uma interface Windows Electron. O motor Reversa de Sandeco Macedo tem versão própria (1.3.7). As pastas de instalação do motor ficam fora da contagem.

| Área | Responsabilidade |
|---|---|
| app | index.html, workspace.js, auxiliares da interface, estilos, ícones e documento isolado para diagramas |
| desktop | main.cjs, preload.cjs, persistência, sessões, integrações e utilitário Python |
| desktop/interpreter | classificação, decisões, menus e turnos |
| scripts | preparação de distribuição e três replays |
| test | contratos sintéticos e 22 arquivos de testes, incluindo a suíte com janela |

A extração original examinou 72 arquivos nos quatro diretórios. A recuperação posterior de 19 arquivos de testes trouxe o total para 91. São 69 arquivos CJS, 14 JS, dois HTML e um de cada tipo CSS, PY, PS1, MD, ICO e PNG. A raiz da seleção contém os manifestos npm, .npmrc, .gitignore, README.md e CREDITOS.md. Nenhum pipeline CI, Compose de execução desta cópia, DDL ou migração de banco foi identificado. A interface pode administrar ambientes Compose de projetos.

**Revisão editorial** · `npm start` abre o Electron. No Windows, `npm test` roda a suíte completa, incluindo a interface e o tutorial. `npm run dist` gera o instalador NSIS x64. Veja o [guia de testes](../test/MEDALLION.md) e o [guia de empacotamento](../manutencao.md).

A análise agrupa as funções em projetos, tarefas, trabalho, documentação e integrações. Casa de máquinas integra o acompanhamento do trabalho.
