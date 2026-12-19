# Trabalho, sessão e Casa de máquinas · Requisitos

## Responsabilidades e regras

🟢 **R05** · Exigir cobertura para a correção comum e a criação de funções. Em Criar uma função, admitir também a revisão explícita da documentação existente para a tarefa escolhida (app/workspace.js:595,5319–5320,6370–6378 e desktop/sessions.cjs:750–754).

🟢 **R06** · Manter decisões obrigatórias mesmo ao reunir dúvidas (desktop/interpreter/index.cjs · reviewRequest).

🟢 **R14** · Validar a conclusão declarada da descoberta (desktop/sessions.cjs · documentComplete).

## Requisito não funcional

🟢 Uma forma de resposta não reconhecida preserva o texto de origem na projeção de contingência (desktop/interpreter/index.cjs).

## Critérios de aceitação

- 🟢 R05a · Dado uma inspeção de área, quando falta cobertura, então a inspeção é exceção ao bloqueio.
- 🟢 R05b · Dado uma correção convencional, quando a cobertura está incompleta, então a documentação é exigida.
- 🟢 R06a · Dado um pedido de revisão de arquivo reconhecido, quando o modo é file e a pergunta é elegível, então a revisão pode ser apresentada.
- 🟢 R06b · Dado um pedido explícito de autorização, quando o interpretador avalia o fechamento, então a autorização permanece na etapa.
- 🟢 R14a · Dado um estado com as cinco fases concluídas, quando pending está vazio, então documentComplete retorna verdadeiro.
- 🟢 R14b · Dado uma fase ausente, quando a sessão declara conclusão, então a declaração não basta.

- 🟢 R05c · Na instalação inicial de nível completo, confirmar uma tarefa elegível com documentação válida permite usar aquela revisão. Trocar de tarefa, alterar os documentos ou cancelar impede o uso dessa aprovação (desktop/feature-reviews.cjs:124–145).

## Prioridade e rastreabilidade

🟡 Must para R05, R06, R14 por controlarem o resultado principal do fluxo. Classificação técnica inferida.

🟢 `app/workspace.js`, `desktop/sessions.cjs`, `desktop/interpreter/index.cjs`, `app/progress.js`, `desktop/session-recovery.cjs` · [Desenho](design.md) · [Verificação](tasks.md)

## Revisão 0.1.40

🟢 **R19** · Exibir o tutorial offline sobre a mesma janela no primeiro uso ou por Ajuda. Pular ou sair encerra sem concluir. Só avançar no último quadro mostra a conclusão. (app/tour.js:63–65,94–111,320–333,409–429 e app/workspace.js:6479–6481)

🟢 **R20** · Em Trabalho, abrir “Como funcionam os fluxos” para leitura. Manter a expansão no redesenho e a seleção de fluxo fora do guia. (app/workspace.js:6326–6367)

- 🟢 R19a · Pular ou Esc fecha a cena. Avançar além do último passo exibe a conclusão. As explicações de GitHub e MCP são demonstrativas.
- 🟢 R20a · Após expandir e redesenhar, o painel permanece aberto sem iniciar sessão.

## Acompanhamento local

🟢 **R29** · Separar encaminhamento, observação e decisão. Em MCP, Documentar projeto pode iniciar após confirmação. Revisão, correção e função abrem rascunho após confirmação. O observador recebe avisos da tarefa iniciada sem executar decisões (desktop/mcp-flows.cjs:7–12, desktop/mcp-server.cjs:143–155 e desktop/mcp-observation.cjs:16–30,78–89).

- 🟢 R29a · Vínculo ambíguo ou sem início registrado fica fora da lista de recursos elegíveis. Uma pergunta pendente mantém a decisão na interface.
- 🟢 R29b · Perda comprovada de turno ativo admite Interrompida. Uma falha comum aparece como Falhou. A saída do observador não encerra a tarefa (desktop/sessions.cjs:56–72,981–991 e app/workspace.js:5215,6044).
