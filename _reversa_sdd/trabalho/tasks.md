# Trabalho, sessão e Casa de máquinas · Verificações de manutenção

🟡 Ordem sugerida para testes com dados sintéticos e adaptadores simulados. Os itens não indicam execução.

## 1 · R05

- [ ] 🟢 Reproduzir o contrato de app/workspace.js · needsCoverage. Condicionar correções comuns e novas funções à cobertura documental.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado uma correção convencional, quando a cobertura está incompleta, então a documentação é exigida.
- 🟢 Critério de pronto · Dado uma inspeção de área, quando falta cobertura, então a inspeção é exceção ao bloqueio.

## 2 · R06

- [ ] 🟢 Reproduzir o contrato de desktop/interpreter/index.cjs · reviewRequest. Manter decisões obrigatórias mesmo ao reunir dúvidas.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado um pedido explícito de autorização, quando o interpretador avalia o fechamento, então a autorização permanece na etapa.
- 🟢 Critério de pronto · Dado um pedido de revisão de arquivo reconhecido, quando o modo é file e a pergunta é elegível, então a revisão pode ser apresentada.

## 3 · R14

- [ ] 🟢 Reproduzir o contrato de desktop/sessions.cjs · documentComplete. Validar a conclusão declarada da descoberta.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado uma fase ausente, quando a sessão declara conclusão, então a declaração não basta.
- 🟢 Critério de pronto · Dado um estado com as cinco fases concluídas, quando pending está vazio, então documentComplete retorna verdadeiro.

[Cenários completos](requirements.md)

## Cenários adicionais da 0.1.40 · propostos

- [ ] 🟢 R19 · Com perfil vazio e com perfil existente, distinguir abertura automática e manual. Verificar Voltar, Esc, Pular, movimento reduzido, conclusão final e preservação do rascunho sem IPC do tutorial.
- [ ] 🟢 R20 · Expandir e redesenhar. Conferir que a leitura mantém a aba e não abre tarefa, site ou modal. Selecionar pelo menu real.

- [ ] 🟢 R05c · Aprovar apenas a tarefa de função selecionada. Trocar o conteúdo e repetir. Cancelar, trocar de projeto e comparar com correção comum. Conferir que as fases permanecem intactas.
- [ ] 🟢 R29 · Comparar desconexão do observador, interrupção real simulada e falha comum. Reabrir o canal, conferir o aviso pendente e verificar que a retomada exige ação humana.
