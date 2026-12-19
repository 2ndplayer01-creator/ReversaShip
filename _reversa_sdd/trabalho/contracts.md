# Trabalho, sessão e Casa de máquinas · Contratos locais

🟢 session transporta pedidos de trabalho e respostas. reversaship:event envia atualizações e onEvent devolve função de cancelamento da escuta (desktop/preload.cjs).

🟢 O resultado pode ser question, message, paused, completed ou github_push. A interpretação preserva recibo original e controle. A última opção depende de tratamento de autorização próprio.

🟢 Fontes · `app/workspace.js`, `desktop/sessions.cjs`, `desktop/interpreter/index.cjs`, `app/progress.js`, `desktop/session-recovery.cjs`

🟢 rs-first-use aciona o tutorial uma vez e o clique na ajuda permite reabertura. A cena de exemplo não executa operações de negócio (app/tour.js:413–429 e test/tutorial.test.cjs:15–31).

🟢 review-feature-docs recebe key e task. O desktop confirma a documentação para a tarefa. A verificação seguinte restringe a autorização a reversa-forward, reversa-forward-autonomous, reversa-code-express e reversa-add (desktop/main.cjs:470–483 e desktop/feature-reviews.cjs:6,124–145).

🟢 MCP · Aviso com uri e _meta contendo reversaship/evento (pergunta, concluida, falhou ou interrompida) e reversaship/versao. Os dados da resposta não integram o aviso (desktop/mcp-observation.cjs:78–89).
