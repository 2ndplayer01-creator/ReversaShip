# Documentação, respostas e site · Desenho técnico

## Interface e dependências

🟢 `app/documentation.js`, `desktop/documentation-review.cjs`, `desktop/projects.cjs`, `app/diagram.js`, `app/workspace.js`

- 🟢 resolveLink(href, section, folder) → destino externo ou arquivo com posição
- 🟢 fillDocumentationAnswers(review, revision, answers) → Markdown atualizado ou erro
- 🟢 collectDocuments(project, base) → documentos, destino e número de omissões

## Fluxos e alternativas

🟢 docView distingue ausência de documentos, consulta e preparação ou abertura do site. options usa o primeiro título de nível 1, senão o nome do arquivo. Repetições recebem o caminho. A renderização Markdown desliga HTML e imagens. resolveLink distingue fragmentos, linha e caminho, rejeita caminho Windows alheio e separa links externos. docs-link exige HTTPS sem usuário ou senha. Diagramas Mermaid usam quadro com sandbox e imagem de retorno. A leitura do código do diagrama é alternativa à prévia.

🟢 readDocumentationReview reconhece seções H2/H3 e campo Resposta ou Answer fora de blocos de código. A presença de texto salvo difere de aplicação confirmada no contexto. A gravação rejeita revisão divergente, ID repetido, desconhecido ou não pendente e resposta vazia. A política file não elimina autorizações.

🟢 collectDocuments considera até 500 arquivos Markdown com limite de leitura de 512 KiB por arquivo e profundidade solicitada de 64. A leitura usa os originais (desktop/projects.cjs:294–304). Todos os arquivos alterna entre assuntos e pastas sem mover arquivos (app/documentation.js:186–250). O site local tem saída própria em _reversa_docs.

## Estado e sinais observáveis

- 🟢 Documento · docs associa caminho relativo a texto. docSection é a seleção opcional, com fallback no primeiro arquivo. siteRev indica existência de versão do site na interface.
- 🟢 Revisão · file e revision identificam a versão do documento. questions contém id, title, context e status pending, saved ou applied. O ID combina hash de título e contexto com número da ocorrência.

[Fluxograma](../flowcharts/documentacao.md) · [Contratos](contracts.md)

## Revisão 0.1.40

🟢 R21 · desktop/document-metadata.cjs:7–43 filtra o índice opcional pela raiz e registra áreas dos canônicos. app/sdd-map.js:65–85 distingue cobertura parcial, sem documentos, etapas concluídas e cobertura não confirmada. O nível declarado não comprova R14. A falta de um opcional, por si só, não reduz a cobertura (test/sdd-map.test.cjs:32–79).
