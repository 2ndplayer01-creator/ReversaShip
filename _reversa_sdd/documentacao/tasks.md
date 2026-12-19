# Documentação, respostas e site · Verificações de manutenção

🟡 Ordem sugerida para testes com dados sintéticos e adaptadores simulados. Os itens não indicam execução.

## 1 · R07

- [ ] 🟢 Reproduzir o contrato de desktop/documentation-review.cjs · fillDocumentationAnswers. Gravar respostas somente na revisão correspondente.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado uma revisão alterada, quando a pessoa envia respostas antigas, então a gravação é rejeitada.
- 🟢 Critério de pronto · Dado um ID pendente e texto preenchido, quando a revisão coincide, então a resposta entra como citação.

## 2 · R08

- [ ] 🟢 Conferir leitura na pasta de saída e o contador de omissões com um arquivo além do limite. Verificar que a consulta não cria cópias.
- [ ] 🟢 Tentar abrir o site sem índice e verificar a recusa sem perda de documentos.

## 3 · R15

- [ ] 🟢 Reproduzir o contrato de app/documentation.js · resolveLink. Separar a referência de arquivo da posição citada.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado um caminho absoluto Windows de outro projeto, quando o link é resolvido, então a navegação é recusada.
- 🟢 Critério de pronto · Dado um destino interno com linha, quando o link é resolvido, então arquivo e linha são retornados separadamente.

[Cenários completos](requirements.md)

## Cenários adicionais da 0.1.40 · propostos

- [ ] 🟢 R21 · Simular nível completo sem comprovação das fases, remover um canônico da amostra e conferir cobertura parcial. Buscar uma palavra presente em título e corpo, depois apenas no caminho. Conferir arquivo e linha.
