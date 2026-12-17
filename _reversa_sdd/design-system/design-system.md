# Sistema visual da interface Windows

🟢 O escopo #rr-sessions organiza a lateral de projetos, o cabeçalho, as abas, o painel de progresso e a área de trabalho. app/index.html fornece a estrutura. app/workspace.js cria cartões, botões, seletores, árvores e diálogos. Lucide fornece ícones.

| Componente | Estado visível na fonte |
|---|---|
| work-tab | aria-current identifica a seção selecionada |
| project-picker | seleção em grupo com estado indeterminado e contagem |
| progress-pair | progresso do trabalho e da etapa, com textos auxiliares |
| cm-task-pick | aria-pressed marca a tarefa acompanhada |
| rs-document | títulos, referências e diagramas expansíveis |
| rr-live | avisos em região de atualização educada |

[Paleta](color-palette.md) · [Tipografia](typography.md) · [Layout](spacing.md) · [Tokens](tokens.md)

A extração usa CSS e estrutura da interface. A presença de atributos de acessibilidade não certifica o uso com leitores de tela.