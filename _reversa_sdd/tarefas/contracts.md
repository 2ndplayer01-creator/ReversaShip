# Tarefas e filtros da Casa de máquinas · Contratos locais

🟢 view recebe o projeto e produz current, pending, suggestions, history, archived e byId. A fila visual inclui ainda itens de orderedQueue.

🟢 roomFilter recebe o registro e devolve task(trace) e step(event), ambos booleanos. Um passo done ou future fica fora da lista visível.

🟢 Fontes · `app/work-manager.js`, `app/project-list.js`, `app/workspace.js`, `desktop/work-records.cjs`

🟢 R04 · history exige result em Encerrada, Interrompida ou Falhou. archivedAt fora da sessão e heldWith são tratados antes da inclusão (app/work-manager.js:172–194).
