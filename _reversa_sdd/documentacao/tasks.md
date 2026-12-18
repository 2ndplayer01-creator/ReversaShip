# Documentação, respostas e site · Verificações de manutenção

> **Atualização 0.1.44:** a ação **Aplicar na pasta do projeto**, o contrato IPC docs-copy e a rotina applyDocuments foram retirados. R08/R08a/R08b e os critérios de cópia abaixo são históricos. A aba lê os originais; a geração do site permanece separada.

🟡 Ordem sugerida para testes com dados sintéticos e adaptadores simulados. Os itens não indicam execução.

## 1 · R07

- [ ] 🟢 Reproduzir o contrato de desktop/documentation-review.cjs · fillDocumentationAnswers. Gravar respostas somente na revisão correspondente.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado uma revisão alterada, quando a pessoa envia respostas antigas, então a gravação é rejeitada.
- 🟢 Critério de pronto · Dado um ID pendente e texto preenchido, quando a revisão coincide, então a resposta entra como citação.

## 2 · R08

- [ ] 🟢 Reproduzir o contrato de desktop/projects.cjs · applyDocuments. Preservar documentos existentes ao aplicar cópia.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado um nome ocupado, quando a escrita exclusiva encontra EEXIST, então o existente é preservado e conta em preserved.
- 🟢 Critério de pronto · Dado um nome livre, quando a cópia é solicitada, então o arquivo novo conta em copied.

## 3 · R15

- [ ] 🟢 Reproduzir o contrato de app/documentation.js · resolveLink. Separar a referência de arquivo da posição citada.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado um caminho absoluto Windows de outro projeto, quando o link é resolvido, então a navegação é recusada.
- 🟢 Critério de pronto · Dado um destino interno com linha, quando o link é resolvido, então arquivo e linha são retornados separadamente.

[Cenários completos](requirements.md)

## Cenários adicionais da 0.1.40 · propostos

- [ ] 🟢 R21 · Simular nível completo sem comprovação das fases, remover um canônico da amostra e conferir cobertura parcial. Buscar texto e verificar arquivo e linha.
