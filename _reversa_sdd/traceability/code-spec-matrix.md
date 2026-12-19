# Matriz código e especificação

Fonte local 0.2.3 com alterações até a 015. Cada caminho aparece uma vez. O escopo anterior de app, desktop, scripts e test passou de 111 arquivos na 0.1.40 para 182 nesta árvore. Incluem-se também build, ops, os dois manifestos npm e a configuração do agente MCP. Total de 191 arquivos. Saídas, dependências instaladas, metadados do motor e registros de execução ficam fora do recorte.

🟢 Direto indica citação do caminho nos requisitos, desenho, tarefas ou contratos (62). Em vínculos mistos, as demais associações são inferidas. 🟡 Por função indica associação técnica pelo conteúdo ou finalidade (119). Os 10 itens de apoio global cobrem recursos visuais, infraestrutura de testes e dependências. A matriz localiza o módulo responsável e não mede execução de testes.

[Projetos](../projetos/requirements.md) · [Tarefas](../tarefas/requirements.md) · [Trabalho](../trabalho/requirements.md) · [Documentação](../documentacao/requirements.md) · [Integrações](../integracoes/requirements.md)

| Fonte | Módulo | Associação |
|---|---|---|
| app/account-session.js | trabalho, integracoes | 🟡 Por função |
| app/answer-help.js | trabalho, integracoes | 🟡 Por função |
| app/app-update.js | integracoes | 🟡 Por função |
| app/deploy.js | integracoes | 🟢 Direto |
| app/diagram.html | documentacao | 🟡 Por função |
| app/diagram.js | documentacao | 🟢 Direto |
| app/documentation.js | documentacao | 🟢 Direto |
| app/edit-policy.js | projetos, integracoes | 🟡 Por função |
| app/github.js | integracoes | 🟢 Direto |
| app/icon.ico | global | Apoio transversal |
| app/icon.png | global | Apoio transversal |
| app/index.html | projetos, tarefas, trabalho, documentacao, integracoes | 🟡 Por função |
| app/interaction-controls.js | trabalho | 🟡 Por função |
| app/local-production.js | integracoes | 🟡 Por função |
| app/machine-circuit.js | tarefas, trabalho | 🟡 Por função |
| app/progress.js | trabalho | 🟢 Direto |
| app/project-list.js | projetos, tarefas | 🟢 Direto |
| app/resume.js | trabalho, integracoes | 🟡 Por função |
| app/sdd-map.js | trabalho, documentacao | 🟢 Direto · direto em documentacao |
| app/storage.js | projetos | 🟢 Direto |
| app/styles.css | global | Apoio transversal |
| app/tour-browser.css | trabalho | 🟡 Por função |
| app/tour-browser.js | trabalho | 🟡 Por função |
| app/tour-calculator-LICENSE.txt | trabalho | 🟡 Por função |
| app/tour-film.js | trabalho | 🟢 Direto |
| app/tour.css | trabalho | 🟡 Por função |
| app/tour.js | trabalho | 🟢 Direto |
| app/updates.js | integracoes | 🟡 Por função |
| app/work-manager.js | tarefas, trabalho | 🟢 Direto · direto em tarefas |
| app/workspace.js | projetos, tarefas, trabalho, documentacao, integracoes | 🟢 Direto |
| desktop/account-link.cjs | integracoes | 🟡 Por função |
| desktop/account-login.cjs | integracoes | 🟢 Direto |
| desktop/answer-help.cjs | trabalho, integracoes | 🟢 Direto · direto em integracoes |
| desktop/anthropic.cjs | trabalho, integracoes | 🟢 Direto · direto em integracoes |
| desktop/antigravity-cli.cjs | trabalho, integracoes | 🟡 Por função |
| desktop/antigravity.cjs | trabalho, integracoes | 🟢 Direto · direto em integracoes |
| desktop/api-session.cjs | trabalho, integracoes | 🟡 Por função |
| desktop/api-vault.cjs | integracoes | 🟡 Por função |
| desktop/app-update.cjs | integracoes | 🟢 Direto |
| desktop/artifact-use.cjs | projetos | 🟡 Por função |
| desktop/assistant-models.cjs | trabalho, integracoes | 🟡 Por função |
| desktop/bin/gh.exe | integracoes | 🟡 Por função |
| desktop/bin/github-cli-LICENSE.txt | integracoes | 🟡 Por função |
| desktop/bin/github-cli-version.txt | integracoes | 🟡 Por função |
| desktop/build-space.cjs | projetos, integracoes | 🟡 Por função |
| desktop/cloudflare-local.cjs | integracoes | 🟢 Direto |
| desktop/codex-approvals.cjs | trabalho, integracoes | 🟡 Por função |
| desktop/codex-profile.cjs | trabalho, integracoes | 🟡 Por função |
| desktop/codex-runtime.cjs | trabalho, integracoes | 🟡 Por função |
| desktop/delivery-receipt.cjs | integracoes | 🟢 Direto |
| desktop/delivery.cjs | integracoes | 🟢 Direto |
| desktop/deploy.cjs | integracoes | 🟢 Direto |
| desktop/docker-trials.cjs | projetos, integracoes | 🟡 Por função |
| desktop/document-metadata.cjs | trabalho, documentacao | 🟢 Direto · direto em documentacao |
| desktop/documentation-review.cjs | trabalho, documentacao | 🟢 Direto · direto em documentacao |
| desktop/edit-policy-git.cjs | projetos, integracoes | 🟢 Direto · direto em integracoes |
| desktop/edit-policy.cjs | projetos, integracoes | 🟢 Direto · direto em integracoes |
| desktop/feature-reviews.cjs | trabalho, documentacao | 🟢 Direto · direto em trabalho |
| desktop/git-hygiene.cjs | integracoes | 🟢 Direto |
| desktop/github-clone.cjs | integracoes | 🟢 Direto |
| desktop/github-first.cjs | integracoes | 🟢 Direto |
| desktop/github-local.cjs | integracoes | 🟢 Direto |
| desktop/github-repositories.cjs | integracoes | 🟢 Direto |
| desktop/github.cjs | integracoes | 🟢 Direto |
| desktop/interpreter/bronze.cjs | trabalho | 🟡 Por função |
| desktop/interpreter/context.cjs | trabalho | 🟡 Por função |
| desktop/interpreter/decisions.cjs | trabalho | 🟡 Por função |
| desktop/interpreter/gold.cjs | trabalho | 🟡 Por função |
| desktop/interpreter/index.cjs | trabalho | 🟢 Direto |
| desktop/interpreter/isolated-turn.cjs | trabalho | 🟡 Por função |
| desktop/interpreter/menus.cjs | trabalho | 🟡 Por função |
| desktop/interpreter/pricing.cjs | trabalho | 🟡 Por função |
| desktop/interpreter/requests.cjs | trabalho | 🟡 Por função |
| desktop/interpreter/semantic.cjs | trabalho | 🟡 Por função |
| desktop/interpreter/silver.cjs | trabalho | 🟡 Por função |
| desktop/interpreter/turn-messages.cjs | trabalho | 🟡 Por função |
| desktop/interpreter/turn-temp.cjs | trabalho | 🟡 Por função |
| desktop/local-access.cjs | integracoes | 🟢 Direto |
| desktop/local-production.cjs | integracoes | 🟢 Direto |
| desktop/local-web.cjs | integracoes | 🟢 Direto |
| desktop/main.cjs | projetos, tarefas, trabalho, documentacao, integracoes | 🟢 Direto · direto em projetos, trabalho, documentacao, integracoes |
| desktop/managed-artifacts.cjs | projetos | 🟢 Direto |
| desktop/mcp-desktop.cjs | tarefas, trabalho, documentacao | 🟡 Por função |
| desktop/mcp-flows.cjs | tarefas, trabalho, documentacao | 🟢 Direto · direto em trabalho |
| desktop/mcp-handoff.cjs | tarefas, trabalho, documentacao | 🟡 Por função |
| desktop/mcp-install.cjs | tarefas, trabalho, documentacao | 🟡 Por função |
| desktop/mcp-observation.cjs | tarefas, trabalho, documentacao | 🟢 Direto · direto em trabalho |
| desktop/mcp-server.cjs | tarefas, trabalho, documentacao | 🟢 Direto · direto em trabalho |
| desktop/native-interactions.cjs | tarefas, trabalho | 🟡 Por função |
| desktop/native-tasks.cjs | tarefas | 🟡 Por função |
| desktop/ollama.cjs | trabalho, integracoes | 🟢 Direto · direto em integracoes |
| desktop/openrouter.cjs | trabalho, integracoes | 🟢 Direto · direto em integracoes |
| desktop/operation-package.cjs | integracoes | 🟡 Por função |
| desktop/preload.cjs | projetos, tarefas, trabalho, documentacao, integracoes | 🟢 Direto · direto em trabalho |
| desktop/process.cjs | integracoes | 🟡 Por função |
| desktop/progress.cjs | trabalho | 🟡 Por função |
| desktop/project-base.cjs | projetos | 🟢 Direto |
| desktop/project-executor.cjs | integracoes | 🟡 Por função |
| desktop/projects.cjs | projetos, documentacao, integracoes | 🟢 Direto |
| desktop/providers.cjs | trabalho, integracoes | 🟢 Direto · direto em integracoes |
| desktop/register-executor.cjs | integracoes | 🟡 Por função |
| desktop/replace-v1.py | integracoes | 🟡 Por função |
| desktop/reversa-guidance.cjs | trabalho, integracoes | 🟡 Por função |
| desktop/reversa-guide.json | trabalho, integracoes | 🟡 Por função |
| desktop/session-recovery.cjs | tarefas, trabalho | 🟢 Direto · direto em trabalho |
| desktop/sessions.cjs | tarefas, trabalho, documentacao, integracoes | 🟢 Direto · direto em trabalho, integracoes |
| desktop/ssh-agent.cjs | integracoes | 🟡 Por função |
| desktop/static-site.cjs | integracoes | 🟡 Por função |
| desktop/storage.cjs | projetos | 🟢 Direto |
| desktop/store.cjs | integracoes | 🟢 Direto |
| desktop/turn-control.cjs | trabalho, integracoes | 🟡 Por função |
| desktop/update-profile.cjs | integracoes | 🟢 Direto |
| desktop/update-worker.cjs | integracoes | 🟡 Por função |
| desktop/updates.cjs | integracoes | 🟢 Direto |
| desktop/work-artifacts.cjs | tarefas | 🟡 Por função |
| desktop/work-records.cjs | tarefas | 🟢 Direto |
| desktop/work-update.cjs | integracoes | 🟡 Por função |
| scripts/build-desktop.cjs | projetos, integracoes | 🟡 Por função |
| scripts/prepare-github.ps1 | integracoes | 🟡 Por função |
| scripts/release-private.cjs | integracoes | 🟡 Por função |
| scripts/replay-bronze.cjs | trabalho | 🟡 Por função |
| scripts/replay-interpreter.cjs | trabalho | 🟡 Por função |
| scripts/replay-work-manager.cjs | tarefas | 🟡 Por função |
| scripts/test-medallion.cjs | global | Apoio transversal |
| scripts/test-tour-desktop.cjs | trabalho | 🟡 Por função |
| scripts/verify-runtime.cjs | integracoes | 🟡 Por função |
| test/MEDALLION.md | global | Apoio transversal |
| test/account-login.test.cjs | integracoes | 🟡 Por função |
| test/answer-help.test.cjs | trabalho, integracoes | 🟡 Por função |
| test/anthropic.test.cjs | trabalho, integracoes | 🟡 Por função |
| test/antigravity.test.cjs | trabalho, integracoes | 🟡 Por função |
| test/app-update.test.cjs | integracoes | 🟡 Por função |
| test/artifact-fixture.cjs | projetos | 🟡 Por função |
| test/bronze.test.cjs | trabalho | 🟡 Por função |
| test/build-desktop.test.cjs | projetos, integracoes | 🟡 Por função |
| test/build-space.test.cjs | projetos, integracoes | 🟡 Por função |
| test/contracts.test.cjs | projetos, tarefas, trabalho, documentacao, integracoes | 🟡 Por função |
| test/contratos-sinteticos.md | global | Apoio transversal |
| test/delivery-receipt.test.cjs | integracoes | 🟡 Por função |
| test/delivery-space.test.cjs | projetos, integracoes | 🟡 Por função |
| test/deploy.test.cjs | integracoes | 🟢 Direto |
| test/desktop.test.cjs | projetos, tarefas, trabalho, documentacao, integracoes | 🟡 Por função |
| test/docker-trials.test.cjs | projetos, integracoes | 🟡 Por função |
| test/edit-policy-ui.test.cjs | projetos, integracoes | 🟡 Por função |
| test/edit-policy.test.cjs | projetos, integracoes | 🟡 Por função |
| test/executor.test.cjs | integracoes | 🟡 Por função |
| test/feature-reviews.test.cjs | trabalho, documentacao | 🟡 Por função |
| test/git-hygiene.test.cjs | integracoes | 🟡 Por função |
| test/github-first.test.cjs | integracoes | 🟢 Direto |
| test/github-lab.cjs | integracoes | 🟡 Por função |
| test/github-releases-ui.test.cjs | integracoes | 🟡 Por função |
| test/github-repositories.test.cjs | integracoes | 🟡 Por função |
| test/github-window.test.cjs | integracoes | 🟡 Por função |
| test/gold.test.cjs | trabalho | 🟡 Por função |
| test/interpreter.test.cjs | trabalho | 🟡 Por função |
| test/local-production.test.cjs | integracoes | 🟡 Por função |
| test/managed-artifacts.test.cjs | projetos | 🟡 Por função |
| test/mcp.test.cjs | tarefas, trabalho, documentacao | 🟡 Por função |
| test/medallion-controls.cjs | global | Apoio transversal |
| test/medallion-suites.json | global | Apoio transversal |
| test/medallion.test.cjs | trabalho | 🟡 Por função |
| test/native-interactions.test.cjs | tarefas, trabalho | 🟡 Por função |
| test/ollama.test.cjs | trabalho, integracoes | 🟡 Por função |
| test/openrouter.test.cjs | trabalho, integracoes | 🟡 Por função |
| test/progress.test.cjs | trabalho | 🟡 Por função |
| test/project-base.test.cjs | projetos | 🟢 Direto |
| test/project-list.test.cjs | projetos, tarefas | 🟢 Direto |
| test/python-runtime.test.cjs | integracoes | 🟡 Por função |
| test/release-private.test.cjs | integracoes | 🟡 Por função |
| test/requests.test.cjs | trabalho | 🟡 Por função |
| test/resume.test.cjs | trabalho, integracoes | 🟡 Por função |
| test/reversa-guidance.test.cjs | trabalho, integracoes | 🟡 Por função |
| test/sdd-map.test.cjs | trabalho, documentacao | 🟢 Direto · direto em documentacao |
| test/session-recovery.test.cjs | tarefas, trabalho | 🟡 Por função |
| test/silver.test.cjs | trabalho | 🟡 Por função |
| test/storage.test.cjs | projetos | 🟢 Direto |
| test/support/remote-lab.cjs | integracoes | 🟡 Por função |
| test/support/ssh-lab.sh | integracoes | 🟡 Por função |
| test/tour-machine.test.cjs | trabalho | 🟡 Por função |
| test/tutorial.test.cjs | trabalho | 🟢 Direto |
| test/updates.test.cjs | integracoes | 🟢 Direto |
| test/work-manager.test.cjs | tarefas, trabalho | 🟡 Por função |
| ops/README.md | integracoes | 🟡 Por função |
| ops/delivery.example.json | integracoes | 🟡 Por função |
| ops/release-hook | integracoes | 🟡 Por função |
| ops/reversaship-ops | integracoes | 🟡 Por função |
| ops/static.yml | integracoes | 🟡 Por função |
| build/installer.nsh | integracoes | 🟡 Por função |
| package.json | global | Apoio transversal |
| package-lock.json | global | Apoio transversal |
| mcp-agent-setup.json | tarefas, trabalho, documentacao | 🟡 Por função |

## Alterações desde a matriz anterior

Vínculos antes estimados com citação direta nesta revisão · desktop/answer-help.cjs, desktop/preload.cjs. As associações originais de R22 e R23 continuam documentadas na [revisão de 0.1.40](../confidence-report-0.1.40.md). A organização por módulo foi mantida. Sem surface.json, a conferência de escopo usa o índice, a árvore local e os adendos.
