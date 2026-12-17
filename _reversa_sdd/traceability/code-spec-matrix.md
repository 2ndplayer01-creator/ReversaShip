# Matriz código e especificação

A extração original abrangeu 72 arquivos em app, desktop, scripts e test. O manifesto e o arquivo de resolução npm são transversais e constam no inventário. A marca verde identifica referência direta no conjunto documental ou teste associado. Amarelo indica vínculo estimado pela responsabilidade. Associação não mede cobertura de linhas. Os itens n/a incluem recursos, utilitários e suporte fora dos contratos desta versão.

| Fonte | Funcionalidade | Cobertura |
|---|---|---|
| app/account-session.js | integracoes | 🟡 Associação funcional |
| app/answer-help.js | trabalho | 🟡 Associação funcional |
| app/diagram.html | documentacao | 🟡 Associação funcional |
| app/diagram.js | documentacao | 🟢 Referência direta |
| app/documentation.js | documentacao | 🟢 Referência direta |
| app/edit-policy.js | integracoes | 🟡 Associação funcional |
| app/github.js | integracoes | 🟡 Associação funcional |
| app/icon.ico | n/a | Fora do contrato funcional |
| app/icon.png | n/a | Fora do contrato funcional |
| app/index.html | trabalho | 🟡 Associação funcional |
| app/interaction-controls.js | trabalho | 🟡 Associação funcional |
| app/progress.js | trabalho | 🟢 Referência direta |
| app/project-list.js | projetos, tarefas | 🟢 Referência direta |
| app/resume.js | trabalho | 🟡 Associação funcional |
| app/storage.js | projetos | 🟢 Referência direta |
| app/styles.css | trabalho | 🟡 Associação funcional |
| app/updates.js | integracoes | 🟡 Associação funcional |
| app/work-manager.js | tarefas | 🟢 Referência direta |
| app/workspace.js | projetos, tarefas, trabalho, documentacao | 🟢 Referência direta |
| desktop/account-login.cjs | integracoes | 🟡 Associação funcional |
| desktop/answer-help.cjs | trabalho | 🟡 Associação funcional |
| desktop/assistant-models.cjs | trabalho | 🟡 Associação funcional |
| desktop/codex-approvals.cjs | trabalho | 🟡 Associação funcional |
| desktop/codex-profile.cjs | trabalho | 🟡 Associação funcional |
| desktop/codex-runtime.cjs | trabalho | 🟡 Associação funcional |
| desktop/delivery.cjs | integracoes | 🟢 Referência direta |
| desktop/documentation-review.cjs | documentacao | 🟢 Referência direta |
| desktop/edit-policy.cjs | integracoes | 🟢 Referência direta |
| desktop/github-first.cjs | integracoes | 🟡 Associação funcional |
| desktop/github.cjs | integracoes | 🟢 Referência direta |
| desktop/main.cjs | projetos, integracoes | 🟢 Referência direta |
| desktop/native-interactions.cjs | trabalho | 🟡 Associação funcional |
| desktop/native-tasks.cjs | tarefas | 🟡 Associação funcional |
| desktop/operation-package.cjs | integracoes | 🟡 Associação funcional |
| desktop/preload.cjs | trabalho | 🟡 Associação funcional |
| desktop/process.cjs | integracoes | 🟡 Associação funcional |
| desktop/progress.cjs | trabalho | 🟡 Associação funcional |
| desktop/projects.cjs | projetos, documentacao | 🟢 Referência direta |
| desktop/providers.cjs | integracoes | 🟢 Referência direta |
| desktop/register-executor.cjs | integracoes | 🟡 Associação funcional |
| desktop/replace-v1.py | n/a | Fora do contrato funcional |
| desktop/session-recovery.cjs | trabalho | 🟢 Referência direta |
| desktop/sessions.cjs | trabalho | 🟢 Referência direta |
| desktop/ssh-agent.cjs | integracoes | 🟡 Associação funcional |
| desktop/storage.cjs | projetos | 🟢 Referência direta |
| desktop/store.cjs | integracoes | 🟢 Referência direta |
| desktop/turn-control.cjs | trabalho | 🟡 Associação funcional |
| desktop/update-profile.cjs | integracoes | 🟢 Referência direta |
| desktop/updates.cjs | integracoes | 🟢 Referência direta |
| desktop/work-artifacts.cjs | tarefas | 🟡 Associação funcional |
| desktop/work-records.cjs | tarefas | 🟢 Referência direta |
| desktop/work-update.cjs | integracoes | 🟡 Associação funcional |
| desktop/interpreter/bronze.cjs | trabalho | 🟡 Associação funcional |
| desktop/interpreter/context.cjs | trabalho | 🟡 Associação funcional |
| desktop/interpreter/decisions.cjs | trabalho | 🟡 Associação funcional |
| desktop/interpreter/gold.cjs | trabalho | 🟡 Associação funcional |
| desktop/interpreter/index.cjs | trabalho | 🟢 Referência direta |
| desktop/interpreter/isolated-turn.cjs | trabalho | 🟡 Associação funcional |
| desktop/interpreter/menus.cjs | trabalho | 🟡 Associação funcional |
| desktop/interpreter/pricing.cjs | trabalho | 🟡 Associação funcional |
| desktop/interpreter/requests.cjs | trabalho | 🟡 Associação funcional |
| desktop/interpreter/semantic.cjs | trabalho | 🟡 Associação funcional |
| desktop/interpreter/silver.cjs | trabalho | 🟡 Associação funcional |
| desktop/interpreter/turn-messages.cjs | trabalho | 🟡 Associação funcional |
| scripts/prepare-github.ps1 | n/a | Fora do contrato funcional |
| scripts/replay-bronze.cjs | n/a | Fora do contrato funcional |
| scripts/replay-interpreter.cjs | n/a | Fora do contrato funcional |
| scripts/replay-work-manager.cjs | n/a | Fora do contrato funcional |
| test/contratos-sinteticos.md | n/a | Fora do contrato funcional |
| test/project-list.test.cjs | projetos, tarefas | 🟢 Referência direta |
| test/storage.test.cjs | projetos | 🟢 Referência direta |
| test/updates.test.cjs | integracoes | 🟢 Referência direta |
## Complemento editorial dos testes recuperados

Os 19 arquivos abaixo completam o inventário de 91 arquivos. A associação por tema serve para localizar testes e fica fora das métricas da extração original.

| Tema | Arquivos na pasta test |
|---|---|
| Trabalho e interpretação | `answer-help.test.cjs`, `bronze.test.cjs`, `gold.test.cjs`, `interpreter.test.cjs`, `medallion.test.cjs`, `native-interactions.test.cjs`, `progress.test.cjs`, `requests.test.cjs`, `resume.test.cjs`, `silver.test.cjs` |
| Projetos e políticas de edição | `edit-policy.test.cjs` |
| Tarefas e retomada de sessões | `work-manager.test.cjs`, `session-recovery.test.cjs` |
| Integrações e execução local | `account-login.test.cjs`, `executor.test.cjs`, `github-first.test.cjs`, `python-runtime.test.cjs` |
| Contratos entre áreas e interface Windows | `contracts.test.cjs`, `desktop.test.cjs` |
