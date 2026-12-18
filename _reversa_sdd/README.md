# Documentação do ReversaShip

**Versão 0.2.1.** Comece pelas [notas desta entrega](adendo-0.2.1.md) ou pelo [guia de MCP local](../mcp-local.md). Veja as [notas da 0.2.0](adendo-0.2.0.md). Veja também as [notas da 0.1.45](adendo-0.1.45.md). Consulte a [0.1.43](adendo-0.1.43.md) para a primeira revisão da aba Documentação. Consulte a [0.1.42](adendo-0.1.42.md) para as mudanças do tutorial. O texto abaixo conserva a extração histórica da **0.1.36**.

O **ReversaShip** é a interface desktop para Windows e Linux que reúne projetos, conversas de trabalho, tarefas e documentos. O **Reversa**, criado por **Sandeco Macedo**, é o motor que define os fluxos, especialistas e arquivos de retomada. O manifesto desta cópia declara Reversa 1.3.7. A interface apresenta as escolhas, acompanha a execução e intermedeia operações locais e integrações.

**Escopo da versão** · Referência funcional e técnica em português do Brasil. A extração local combina leitura da fonte, quatro testes sintéticos de árvore e filtros e cinco verificações em memória. Em [Q02](questions.md), o responsável relatou que o Codex funcionou no Windows com uma conta já conectada, da consulta ao catálogo até a geração dos documentos. O relato não cobre novo login. Não foi apresentada homologação formal das integrações. Exemplos e simulações embutidos não comprovam execução. [Evidências e limites](confidence-report.md).

## Windows e Linux na 0.2.1

A mesma base de código e o mesmo comando, `npm run dist`, geram um pacote nativo em cada sistema. A 0.2.1 inclui o instalador NSIS x64 (`.exe`) para Windows e o AppImage x64 (`.AppImage`) para Linux. A validação no Linux x64 cobriu 26 testes focados, a geração e a extração do AppImage e a verificação do SHA-256.

Veja o [guia de empacotamento](../manutencao.md). O [requisito R18](projetos/requirements.md) descreve as pastas padrão na primeira abertura e a preservação da escolha salva.

## As quatro abas de um projeto

| Aba | O que mostra | O que merece atenção |
|---|---|---|
| **Trabalho** | Escolha de fluxo, sessão, pergunta, aprovação, progresso e resultado | Uma atividade em andamento pode estar entre duas etapas. A autorização para uma operação continua vinculada à decisão apresentada. |
| **Tarefas** | Trabalho atual, pendências, fila, sugestões, histórico, origens e arquivados | Uma entrega encerrada pode deixar uma decisão pendente. Restaurar devolve o registro à lista sem reiniciar a execução. |
| **Documentação** | Documentos por título e caminho, revisão de dúvidas, diagramas e acesso ao site local | Uma resposta salva ainda pode aguardar incorporação. A referência histórica descreve uma cópia manual que foi retirada na 0.1.44; a aba lê os arquivos originais. |
| **Casa de máquinas** | Modelos, especialistas, tarefas e etapas acompanháveis | Uma tarefa arquivada ou encerrada e seus descendentes saem do acompanhamento. A aba Tarefas conserva o registro correspondente. |

A entrada **Iniciar projeto** separa **Neste computador** de **Produção por SSH**. Contas conectadas, GitHub do projeto e Ambiente e produção são controles próprios da interface. A disponibilidade de ações depende do projeto e da sessão.

## Pastas e limpeza

**Criar** usa uma pasta pai e um novo nome. **Abrir** usa o diretório existente. A **varredura** distingue agrupamentos, projetos e partes de outro projeto. Uma pasta com ponto de entrada próprio pode aparecer como projeto ao lado de suas subpastas. Nomes com prefixos semelhantes não bastam para formar uma hierarquia.

**Escolher** controla o que aparece na lateral. Um grupo parcialmente marcado tem alguns filhos visíveis. Mostrar todos altera a seleção e Salvar registra a visibilidade. Se tudo ficar oculto, a lateral oferece Mostrar projetos ocultos. Ocultar não remove arquivos, histórico ou tarefas. A seleção para liberar edição tem outra finalidade e exige uma subpasta válida ou a opção específica de pasta inteira.

**Espaço no PC** distingue espaço livre, cache temporário e backups compartilhados pelos projetos. Ao abrir, o aplicativo pode limpar o cache de páginas reconhecido. Trabalho em curso ou resultado incerto pode adiar a operação. Projetos, documentos, sessões, Git e bancos ficam fora dessa limpeza. A revisão de cópias antigas protege a completa mais recente, verifica a integridade dos dois conjuntos e pede confirmação. Só o conjunto escolhido pode ir à Lixeira. A liberação efetiva do espaço depende do esvaziamento.

## Fluxos de trabalho

| Escolha | Percursos identificados |
|---|---|
| Criar um projeto novo | Ideia, entrevista e especificações do novo produto |
| Documentar projeto | Descoberta assistida ou automática, revisão, site local e automação n8n |
| Consertar algo | Corrigir defeito ou investigar uma área. O padrão pede aprovação para aplicar mudanças. Há também acompanhamento assistido e automático. |
| Criar uma função | Ciclo completo, expresso ou ajuste de entrega existente |
| Brainstorm | Enquadrar o problema, comparar alternativas e registrar a escolha |
| Otimizar | Desempenho e manutenção ou revisão visual da interface |
| Migrar/reconstruir | Planejar migração ou reconstrução pelas especificações |
| Pedido personalizado | Pedido em texto livre com assistência de redação opcional |
| Mais fluxos e especialidades | Precificação, princípios, mapas, gráficos, identidade visual e ajuda. O catálogo também associa análise de telas, dados, design, retomada, sincronização e diagnóstico aos fluxos correspondentes. |

A documentação completa é pré-condição para a correção comum e a criação de funções. A inspeção de uma área é uma exceção. O ritmo de execução e a preferência de perguntas são independentes. Reunir dúvidas para o final preserva as aprovações obrigatórias.

## Por que uma tarefa mudou de lugar?

A aba Tarefas reúne pendências por prioridade e separa sugestões, resultados e arquivo. A Casa de máquinas usa os vínculos do registro para filtrar o trabalho acompanhável. Pausas e interrupções continuam elegíveis quando o ramo permanece aberto. Etapas futuras e concluídas ficam fora da lista de eventos visíveis. Um item arquivado em um ramo não esconde outro de mesmo nome. [Regras e casos de borda](tarefas/design.md).

## Integrações e manutenção

O adaptador de execução encontrado é OpenAI via Codex. Google e OpenRouter aparecem como planejados. O GitHub do projeto trata conta e envio de commits. Ambiente e produção trata cópia local, testes e destino por SSH. Uma transferência de revisão não comprova que o serviço foi ativado ou verificado. [Contratos de integração](integracoes/contracts.md).

- [Inventário](inventory.md) e [versões](dependencies.md)
- [Regras de domínio](domain.md), [permissões](permissions.md) e [estados](state-machines.md)
- [Arquitetura e diagramas](architecture.md), [análise de código](code-analysis.md), [dados](data-dictionary.md) e [sistema visual](design-system/design-system.md)
- [Projetos](projetos/requirements.md) · [Tarefas](tarefas/requirements.md) · [Trabalho](trabalho/requirements.md) · [Documentação](documentacao/requirements.md) · [Integrações](integracoes/requirements.md)
- [Histórias](user-stories/interface-windows.md), [matriz de código](traceability/code-spec-matrix.md) e [matriz de impacto](traceability/spec-impact-matrix.md)
- [Dúvidas em aberto](questions.md) e [lacunas](gaps.md)

- [Notas de revisão e mudanças da 0.1.41](adendo-0.1.41.md).
