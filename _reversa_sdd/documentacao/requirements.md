# Documentação, respostas e site · Requisitos

## Responsabilidades e regras

🟢 **R07** · Gravar respostas somente na revisão correspondente (desktop/documentation-review.cjs · fillDocumentationAnswers).

🟢 **R08** · A partir da [0.1.44](../adendo-0.1.44.md), consultar os originais na saída do projeto. O contrato anterior de cópia foi retirado. O site mantém saída própria (desktop/projects.cjs:284–304 e desktop/main.cjs:165–167).

🟢 **R15** · Separar a referência de arquivo da posição citada (app/documentation.js · resolveLink).

## Requisito não funcional

🟢 A renderização de documentos desativa HTML e imagens no Markdown (app/workspace.js · documentMarkdown).

## Critérios de aceitação

- 🟢 R07a · Dado um ID pendente e texto preenchido, quando a revisão coincide, então a resposta entra como citação.
- 🟢 R07b · Dado uma revisão alterada, quando a pessoa envia respostas antigas, então a gravação é rejeitada.
- 🟢 R08a · Ao abrir ou atualizar, ler os Markdown no diretório configurado. Contabilizar os arquivos omitidos sem criar uma segunda pasta.
- 🟢 R08b · Sem _reversa_docs/index.html, recusar a abertura do site. A consulta dos documentos permanece independente.
- 🟢 R15a · Dado um destino interno com linha, quando o link é resolvido, então arquivo e linha são retornados separadamente.
- 🟢 R15b · Dado um caminho absoluto Windows de outro projeto, quando o link é resolvido, então a navegação é recusada.

## Prioridade e rastreabilidade

🟡 Must para R07, R08, R15 por controlarem o resultado principal do fluxo. Classificação técnica inferida.

🟢 `app/documentation.js`, `desktop/documentation-review.cjs`, `desktop/projects.cjs`, `app/diagram.js`, `app/workspace.js` · [Desenho](design.md) · [Verificação](tasks.md)

## Revisão 0.1.40

🟢 **R21** · Separar nível declarado, cobertura e disponibilidade dos arquivos. Na busca, localizar o texto por arquivo e linha. (desktop/document-metadata.cjs:25–43 e app/sdd-map.js:65–85,130–153)

- 🟢 R21a · Com as cinco fases pendentes, mesmo com todos os arquivos e nível completo, mostrar cobertura parcial.
- 🟢 R21b · Se só o caminho corresponder a todos os termos, apontar a linha 1. Um título correspondente precede uma linha comum.
