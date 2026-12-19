# Lacunas · ReversaShip 0.2.3 com alterações locais

## 🔴 Q01 · Projetos R11 · Windows

Por orientação anterior, [Q01](questions.md#q01--pastas-de-rede-no-windows) segue aberta. O formulário reconhece a sintaxe UNC (app/workspace.js:2138–2147,2247). Após realpath, o desktop exige letra de unidade (desktop/projects.cjs:15–21). Não há comprovação de suporte a UNC direto ou unidades mapeadas. Retomar quando houver decisão de escopo e evidência por tipo de caminho.

## 🟡 Q03 · Achado para a revisão geral · Linux

A [orientação sobre Q03](questions.md#q03--caminhos-locais-no-linux) foi incorporada. O teste isolado de absoluteFolder devolveu texto vazio para /home/exemplo/Projetos/App. A escolha da base inicial segue outra rotina. Falta verificar [Criar e Abrir na janela Linux](projetos/tasks.md) por digitação e pelo seletor. Até essa conferência, o efeito na interface permanece incerto.

## Histórico preservado

A resposta de [Q02](questions.md#q02--integrações-homologadas) conserva o alcance da verificação de 17/12/2026 na 0.1.36. A resposta não atesta a situação operacional da versão atual.
