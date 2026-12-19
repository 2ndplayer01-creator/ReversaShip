# Documentação, respostas e site · Contratos locais

🟢 collectDocuments retorna documents, destination e omitted. O campo destination indica a saída lida (desktop/projects.cjs:294–304). site solicita abertura do índice local. docs-link aceita URL HTTPS sem credenciais embutidas.

🟢 A revisão publica file, revision e questions. Cada resposta exige id e answer. A gravação preserva a convenção de quebra de linha.

🟢 Fontes · `app/documentation.js`, `desktop/documentation-review.cjs`, `desktop/projects.cjs`, `app/diagram.js`, `app/workspace.js`

🟢 build recebe documentos e metadados e retorna áreas, nível, cobertura e evidências. search devolve no máximo um resultado por arquivo. Busca os termos na mesma linha, prefere título e aceita o caminho na ausência de correspondência no corpo (app/sdd-map.js:130–153).
