# Trabalho, sessão e Casa de máquinas · Desenho técnico

## Interface e dependências

🟢 `app/workspace.js`, `desktop/sessions.cjs`, `desktop/interpreter/index.cjs`, `app/progress.js`, `desktop/session-recovery.cjs`

- 🟢 entryForSession(kind, path, opts, record) → entrada customizada ou skill e argumentos
- 🟢 resolveTurn(receipt, context) → decisão e controle visual
- 🟢 documentComplete(state) → booleano

## Fluxos e alternativas

🟢 A navegação em app/workspace.js:1925–1944 associa Trabalho a Projeto e Sessão, Tarefas ao registro, Documentação também a Site e Casa de máquinas a Modelos. A troca de projeto conserva Tarefas ou Modelos, volta de Site para Documentação e nos demais casos aponta para Projeto. Trabalho volta à sessão se houver etapa ativa.

🟢 flowAgent e entryForSession distinguem pedido livre de skill. Em criação automática, reversa-new recebe expresso. Documentação e ciclo completo de função escolhem as variantes autônomas. Migração e site automáticos recebem --auto. Um bug com ID pode seguir para reversa-debugger-fix. A preferência por dúvidas em arquivo preserva decisões bloqueantes.

🟢 Desktop mantém sessões e eventos. O interpretador captura, classifica e apresenta o retorno. Se a classificação falhar, preserva o texto. Um github_push inicia uma tratativa própria. Uma conclusão de documentação sem as cinco fases concluídas e pending vazio não basta. Em criação, projectDocumented também reconhece estágio done com PRD e Markdown em sdd. Na UI, complete privilegia sessionDocumented booleano e, como alternativa, exige verificação e cobertura de todas as partes não vazias. needsCoverage inclui função e correção convencional, exceto inspeção.

🟢 Casa de máquinas prioriza seleção válida, tarefa atual, sessão correspondente, último rastro e fila. Exibe especialistas, modelos e atividade. O progresso e o estado entre etapas são sinais de acompanhamento. simulateStep e exemplos de fluxo em workspace.js não comprovam ações de uma sessão desktop.

## Estado e sinais observáveis

- 🟢 Sessão · journey.id liga a tarefa. source identifica sessão real ou simulação. current.type descreve o controle atual. idle, activeTurn, awaitingReplay, hold e outcome distinguem espera, sincronização, pausa e entrega.
- 🟢 Turno · original inclui kind, title e text. interpretation pode indicar intent, rule, control e attention. O recibo preserva o retorno para interpretação.
- 🟢 Preferências · questionMode aceita chat ou file. Sem preferência atual a UI tenta herdar respostas compatíveis e recorre a chat. mode auto seleciona o percurso autônomo onde disponível.

[Fluxograma](../flowcharts/trabalho.md) · [Contratos](contracts.md)

## Revisão 0.1.40

🟢 R19 · O filme local (app/tour-film.js:1–3) usa a representação adaptada da calculadora. app/tour.js:63–111,409–429 isola a cena, torna a interface subjacente inerte e restaura o foco ao sair. A seta ou o alvo avança. Esc interrompe a animação e fecha. Ajuda permite rever. A entrega fica no capítulo final (test/tutorial.test.cjs:69–101).

🟢 R20 · O guia é um painel de leitura na aba. guideView.open guarda a expansão no redesenho. A marca de seleção acompanha os controles externos. Preparar deploy abre um diálogo próprio no desktop (app/workspace.js:1974–1996,6326–6367).

## Aprovação específica e acompanhamento

🟢 R05 e R14 · A revisão de tarefa exige instalação inicial com cinco fases pendentes, sem fase ativa, progresso de projeto novo ou checkpoints, versão correspondente, nível completo e saída padrão. A inspeção exige os três canônicos e contracts.md em cada módulo, além do índice, matrizes e relatório. Ignora backups Markdown regulares .md.bak e .md.NNN.bak. Uma segunda leitura confere o conteúdo na confirmação. A autorização em memória é verificada novamente no uso e não altera as fases (desktop/feature-reviews.cjs:5–9,52–75,89–145).

🟢 R29 · A inscrição liga projeto, tarefa e sessão nativa ao cliente MCP. Ao reconectar o canal, conferir a versão opaca. Uma nova ponte exige nova inscrição. Se a URI perder validade, selecionar outra vez. A fila descarta referências antigas ao atingir o limite. A retomada depende de ação da pessoa. Ver [013](../../CHANGELOG.md#024) e [tutorial 015](../../CHANGELOG.md#024).
