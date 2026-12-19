# Tarefas e filtros da Casa de máquinas · Desenho técnico

## Interface e dependências

🟢 `app/work-manager.js`, `app/project-list.js`, `app/workspace.js`, `desktop/work-records.cjs`

- 🟢 view(p) → projeção por estado
- 🟢 roomFilter(ledger=[]) → predicados task e step
- 🟢 canArchive(p, t) → booleano

## Fluxos e alternativas

🟢 view percorre o registro. Arquivados fora da sessão atual vão para Arquivados em ordem de arquivamento decrescente. heldWith retém pedidos vinculados. Resultados com estado Encerrada, Interrompida ou Falhou (app/work-manager.js:182–185) entram no histórico por data de término ou criação. classify separa revisão, alertas, premissas ainda não vistas, decisão, fila, ideia, sugestão e pendência. A tarefa atual não se repete em Pendentes. Uma entrega pode ter ação pendente e histórico. projectTasks agrega fila e achados e ordena por prioridade (P0 antes de P3, sem prioridade depois no rank). Pode indicar Aguarda documentação.

🟢 canArchive recusa bloqueadores, substituídos, pedidos do Reversa e alertas nativos. Fora da sessão aceita Para continuar, Pausada, Bloqueada, Interrompida, Falhou ou Pendente sem heldWith (app/workspace.js:6150–6155). A sessão atual precisa estar ociosa, sem resultado, envio, turno, retomada ou ramificação em curso. archiveWork guarda referência de sessão, opções, rascunho e, quando cabível, pergunta pausada. Restaurar devolve à lista sem executar.

🟢 roomFilter cria um mapa por ID. A busca segue heldWith antes de parent, com conjunto de visitados contra ciclos. Arquivamento, Encerrada ou Encerrado pela sessão excluem o ramo. Sem runId reconhecido, outcome Encerrada ou último passo done também elimina a tarefa. Pausa e interrupção isoladas não a eliminam. Para passos, future e done saem, assim como eventos fechados ou ligados a ramo excluído por tarefa, dono ou chave composta do item. A lista de eventos visíveis é invertida. Nomes iguais não criam vínculo.

## Estado e sinais observáveis

- 🟢 Tarefa · taskLedger é uma lista, vazia por padrão. id textual liga parent, heldWith e journey.id. status textual, priority opcional P0 a P3, archivedAt, at e ended em milissegundos. result e followup opcionais podem coexistir.
- 🟢 Rastro · runId ou taskId liga execução e registro. steps contém pares de estado e dados. outcome opcional. Evento tem id, state e vínculos opcionais traceOwner, parent, taskId e runId.

[Fluxograma](../flowcharts/tarefas.md) · [Contratos](contracts.md)
