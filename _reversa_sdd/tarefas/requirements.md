# Tarefas e filtros da Casa de máquinas · Requisitos

## Responsabilidades e regras

🟢 **R03** · Omitir da Casa de máquinas ramos encerrados ou arquivados por identidade (app/project-list.js · roomFilter).

🟢 **R04** · Projetar histórico e ações sem perder o registro (app/work-manager.js · view).

🟢 **R13** · Arquivar apenas trabalhos elegíveis (app/workspace.js · canArchive e archiveWork).

## Requisito não funcional

🟢 O filtro de ancestrais mantém IDs visitados para terminar mesmo diante de ciclos (app/project-list.js).

## Critérios de aceitação

- 🟢 R03a · Dado um ramo pausado, quando não há ancestral fechado, então ele continua elegível.
- 🟢 R03b · Dado um descendente com avô arquivado, quando roomFilter avalia o ID, então o ramo é ocultado.
- 🟢 R04a · Dado uma tarefa encerrada com resultado e decisão pendente, quando view monta a tela, então histórico e pendência coexistem.
- 🟢 R04b · Dado uma tarefa retida por heldWith, quando a lista é calculada, então ela não aparece isoladamente.
- 🟢 R13a · Dado uma tarefa pendente livre, quando a pessoa arquiva, então o registro recebe archivedAt.
- 🟢 R13b · Dado uma sessão com turno ativo, quando a disponibilidade é calculada, então arquivar fica indisponível.

- 🟢 R04c · Uma tarefa com resultado em Falhou entra no histórico após os filtros de arquivo e vínculo. Só o estado de falha não fecha o ramo da Casa de máquinas (app/work-manager.js:182–185 e app/project-list.js:104–122).
- 🟢 R13c · Fora da sessão atual, uma falha livre de bloqueios e sem heldWith admite arquivamento (app/workspace.js:6150–6155).

## Prioridade e rastreabilidade

🟡 Must para R03, R04, R13 por controlarem o resultado principal do fluxo. Classificação técnica inferida.

🟢 `app/work-manager.js`, `app/project-list.js`, `app/workspace.js`, `desktop/work-records.cjs` · [Desenho](design.md) · [Verificação](tasks.md)
