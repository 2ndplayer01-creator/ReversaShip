# Pastas, visibilidade e espaço no PC · Verificações de manutenção

🟡 Ordem sugerida para testes com dados sintéticos e adaptadores simulados. Os itens não indicam execução.

## 1 · R01

- [ ] 🟢 Reproduzir o contrato de app/project-list.js · tree e visible. Separar a visibilidade de cada entrada da classificação da pasta.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado um grupo sem folhas visíveis, quando a árvore é filtrada, então o grupo desaparece e os cadastros permanecem.
- 🟢 Critério de pronto · Dado um grupo com dois projetos, quando apenas um é marcado e a escolha é salva, então só esse filho aparece e o grupo permanece.

## 2 · R02

- [ ] 🟢 Reproduzir o contrato de desktop/storage.cjs · recycle. Proteger a cópia completa mais recente e revalidar o descarte individual.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado um resultado de atualização incerto, quando a revisão tenta prosseguir, então a operação é bloqueada.
- 🟢 Critério de pronto · Dado um par antigo íntegro e uma cópia mais recente íntegra, quando há confirmação sem mudança nem bloqueio, então só o antigo segue à Lixeira.

## 3 · R11

- [ ] 🟢 Reproduzir o contrato de desktop/main.cjs · pick-folder. Distinguir a seleção de raiz da liberação de subpasta.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado o mesmo projeto, quando o seletor interno recebe a própria raiz, então a seleção é recusada.
- 🟢 Critério de pronto · Dado um projeto registrado, quando o seletor interno recebe um descendente válido, então retorna padrão relativo com /**.

## 4 · R12

- [ ] 🟢 Reproduzir o contrato de desktop/storage.cjs · startupCache. Verificar o escopo de startupCache.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado um item desconhecido no cache, quando a inspeção falha, então o cache é preservado.
- 🟢 Critério de pronto · Dado um perfil correspondente ocioso com cache válido positivo, quando o aplicativo abre, então clearCache é solicitado após nova conferência.

[Cenários completos](requirements.md)

## Cenários adicionais da 0.1.40 · propostos

- [ ] 🟢 R18 · Simular base indisponível e cancelamento. A configuração deve ficar pendente. Reabrir com base salva deve preservá-la.

- [ ] 🟢 R28 · Em diretório descartável, comparar registro de compilação selado e inativo com conteúdo alterado, processo vivo e caminho sobreposto ao perfil. Só o primeiro pode ser removido.

- [ ] 🟢 R01c · Em test/project-list.test.cjs:25–99, comparar seleção de grupo, cadastro exato e pasta externa com e sem ancestral escolhido.
- [ ] 🟢 R02 · Conferir cancelamento, alteração e integridade em test/storage.test.cjs:83–120.
- [ ] 🟡 Q03 · Na revisão geral, conferir na janela Linux o uso de um caminho POSIX digitado e escolhido pelo diálogo em Criar e Abrir. Registrar cada resultado separadamente da escolha da base inicial e do teste isolado.
