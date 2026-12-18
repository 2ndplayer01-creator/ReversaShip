# Trabalho, sessão e Casa de máquinas · Requisitos

## Responsabilidades e regras

🟢 **R05** · Condicionar correções comuns e novas funções à cobertura documental (app/workspace.js · needsCoverage).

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

## Prioridade e rastreabilidade

🟡 Must para R05, R06, R14 por controlarem o resultado principal do fluxo. Classificação técnica inferida.

🟢 `app/workspace.js`, `desktop/sessions.cjs`, `desktop/interpreter/index.cjs`, `app/progress.js`, `desktop/session-recovery.cjs` · [Desenho](design.md) · [Verificação](tasks.md)

## Revisão 0.1.40

🟢 **R19** · Exibir o tutorial offline sobre a mesma janela no primeiro uso ou por Ajuda. Pular ou sair encerra sem concluir. Só avançar no último quadro mostra a conclusão. (app/tour.js:9–29,36–58,110–123,144–162 e app/workspace.js:6265–6267)

🟢 **R20** · Em Trabalho, abrir “Como funcionam os fluxos” para leitura. Manter a expansão no redesenho e a seleção de fluxo fora do guia. (app/workspace.js:6123–6153)
