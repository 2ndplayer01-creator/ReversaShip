# Trabalho, sessão e Casa de máquinas · Contratos locais

🟢 session transporta pedidos de trabalho e respostas. reversaship:event envia atualizações e onEvent devolve função de cancelamento da escuta (desktop/preload.cjs).

🟢 O resultado pode ser question, message, paused, completed ou github_push. A interpretação preserva recibo original e controle. A última opção depende de tratamento de autorização próprio.

🟢 Fontes · `app/workspace.js`, `desktop/sessions.cjs`, `desktop/interpreter/index.cjs`, `app/progress.js`, `desktop/session-recovery.cjs`

🟢 rs-first-use aciona o tutorial uma vez e rs-tutorial permite reabertura. A reprodução usa dados locais sem comandos de negócio. Expandir o guia não cria sessão (app/tour.js:1–10,159–162 e test/tutorial.test.cjs:15–43).
