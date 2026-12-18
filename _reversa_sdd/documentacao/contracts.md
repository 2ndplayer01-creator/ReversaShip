# Documentação, respostas e site · Contratos locais

🟢 docs-copy recebe chave de projeto e devolve copied, preserved e folder. site solicita abertura do índice local. docs-link aceita URL HTTPS sem credenciais embutidas.

🟢 A revisão publica file, revision e questions. Cada resposta exige id e answer. A gravação preserva a convenção de quebra de linha.

🟢 Fontes · `app/documentation.js`, `desktop/documentation-review.cjs`, `desktop/projects.cjs`, `app/diagram.js`, `app/workspace.js`

🟢 build recebe documentos e metadados e retorna áreas, nível, cobertura e evidências. search procura os termos na mesma linha e mantém o arquivo de origem (app/sdd-map.js:19,65–101).
