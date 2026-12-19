# Tarefas e filtros da Casa de máquinas · Verificações de manutenção

🟡 Ordem sugerida para testes com dados sintéticos e adaptadores simulados. Os itens não indicam execução.

## 1 · R03

- [ ] 🟢 Reproduzir o contrato de app/project-list.js · roomFilter. Omitir da Casa de máquinas ramos encerrados ou arquivados por identidade.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado um descendente com avô arquivado, quando roomFilter avalia o ID, então o ramo é ocultado.
- 🟢 Critério de pronto · Dado um ramo pausado, quando não há ancestral fechado, então ele continua elegível.

## 2 · R04

- [ ] 🟢 Reproduzir o contrato de app/work-manager.js · view. Projetar histórico e ações sem perder o registro.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado uma tarefa retida por heldWith, quando a lista é calculada, então ela não aparece isoladamente.
- 🟢 Critério de pronto · Dado uma tarefa encerrada com resultado e decisão pendente, quando view monta a tela, então histórico e pendência coexistem.

## 3 · R13

- [ ] 🟢 Reproduzir o contrato de app/workspace.js · canArchive e archiveWork. Arquivar apenas trabalhos elegíveis.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado uma sessão com turno ativo, quando a disponibilidade é calculada, então arquivar fica indisponível.
- 🟢 Critério de pronto · Dado uma tarefa pendente livre, quando a pessoa arquiva, então o registro recebe archivedAt.

[Cenários completos](requirements.md)

- [ ] 🟢 R04 e R13 · Comparar tarefa em Falhou com e sem resultado, depois com heldWith. Verificar histórico, possibilidade de arquivar e independência do filtro de ramos.

- [ ] 🟢 R03 · Comparar ramos de mesmo nome com IDs diferentes (test/project-list.test.cjs:100).
