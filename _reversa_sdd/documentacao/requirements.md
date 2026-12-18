# Documentação, respostas e site · Requisitos

> **Atualização 0.1.44:** a ação **Aplicar na pasta do projeto**, o contrato IPC docs-copy e a rotina applyDocuments foram retirados. R08/R08a/R08b e os critérios de cópia abaixo são históricos. A aba lê os originais; a geração do site permanece separada.

## Responsabilidades e regras

🟢 **R07** · Gravar respostas somente na revisão correspondente (desktop/documentation-review.cjs · fillDocumentationAnswers).

🟢 **R08** · Preservar documentos existentes ao aplicar cópia (desktop/projects.cjs · applyDocuments).

🟢 **R15** · Separar a referência de arquivo da posição citada (app/documentation.js · resolveLink).

## Requisito não funcional

🟢 A renderização de documentos desativa HTML e imagens no Markdown (app/workspace.js · documentMarkdown).

## Critérios de aceitação

- 🟢 R07a · Dado um ID pendente e texto preenchido, quando a revisão coincide, então a resposta entra como citação.
- 🟢 R07b · Dado uma revisão alterada, quando a pessoa envia respostas antigas, então a gravação é rejeitada.
- 🟢 R08a · Dado um nome livre, quando a cópia é solicitada, então o arquivo novo conta em copied.
- 🟢 R08b · Dado um nome ocupado, quando a escrita exclusiva encontra EEXIST, então o existente é preservado e conta em preserved.
- 🟢 R15a · Dado um destino interno com linha, quando o link é resolvido, então arquivo e linha são retornados separadamente.
- 🟢 R15b · Dado um caminho absoluto Windows de outro projeto, quando o link é resolvido, então a navegação é recusada.

## Prioridade e rastreabilidade

🟡 Must para R07, R08, R15 por controlarem o resultado principal do fluxo. Classificação técnica inferida.

🟢 `app/documentation.js`, `desktop/documentation-review.cjs`, `desktop/projects.cjs`, `app/diagram.js`, `app/workspace.js` · [Desenho](design.md) · [Verificação](tasks.md)

## Revisão 0.1.40

🟢 **R21** · Separar nível declarado, cobertura e disponibilidade dos arquivos. Na busca, localizar o texto por arquivo e linha. (desktop/document-metadata.cjs:25–43 e app/sdd-map.js:65–101)
