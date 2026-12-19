# Dicionário de dados da interface

Campos opcionais dependem da operação. Tipos descrevem objetos JavaScript, sem garantia de esquema relacional.

## Pastas, visibilidade e espaço no PC

- **Projeto**. Chave textual no mapa projects. name e path identificam a entrada visual, folder é o diretório registrado no desktop. groupBase delimita o agrupamento opcional externo. openedManually, production, github e stage são opcionais. hiddenProjects é uma lista de IDs, vazia por padrão.
- **Varredura**. version 1, known por chave normalizada, order de chaves, latest com dirs e files novos, questions e decisions por chave. Uma escolha explícita group, project ou part precede a heurística.
- **Cópia**. name textual, at em milissegundos e bytes numéricos ou nulos. complete indica pares presentes, standard restringe nomes, latest marca a completa mais recente e reviewable permite revisão. blocked vale para todos os projetos.

## Tarefas e filtros da Casa de máquinas

- **Tarefa**. taskLedger é uma lista, vazia por padrão. id textual liga parent, heldWith e journey.id. status textual, priority opcional P0 a P3, archivedAt, at e ended em milissegundos. result e followup opcionais podem coexistir.
- **Rastro**. runId ou taskId liga execução e registro. steps contém pares de estado e dados. outcome opcional. Evento tem id, state e vínculos opcionais traceOwner, parent, taskId e runId.

## Trabalho, sessão e Casa de máquinas

- **Sessão**. journey.id liga a tarefa. source identifica sessão real ou simulação. current.type descreve o controle atual. idle, activeTurn, awaitingReplay, hold e outcome distinguem espera, sincronização, pausa e entrega.
- **Turno**. original inclui kind, title e text. interpretation pode indicar intent, rule, control e attention. O recibo preserva o retorno para interpretação.
- **Preferências**. questionMode aceita chat ou file. Sem preferência atual a UI tenta herdar respostas compatíveis e recorre a chat. mode auto seleciona o percurso autônomo onde disponível.

## Documentação, respostas e site

- **Documento**. docs associa caminho relativo a texto. docSection é a seleção opcional, com fallback no primeiro arquivo. siteRev indica existência de versão do site na interface.
- **Revisão**. file e revision identificam a versão do documento. questions contém id, title, context e status pending, saved ou applied. O ID combina hash de título e contexto com número da ocorrência.

## Contas, permissões, ambiente e entregas

- **Workspace**. workspace.json reúne mapas accounts, projects e sessions, inicialmente vazios, e view inicialmente nula. A fila de gravação serializa substituições e tenta novamente em erros transitórios do Windows.
- **Política**. revision identifica a versão lida. mode blocked, limited ou project deriva de allowLegacyEdits booleano e allowedPaths opcional de padrões relativos.
- **Entrega**. localTest registra at, commit ou nulidade e report, ou erro. production descreve o destino. updateRuns associa plano a progresso, opções pendentes, falha e etapas concluídas.
- 🟢 **Aprovação de tarefa** · task e fingerprint ficam em memória por projeto (desktop/feature-reviews.cjs:120–145).
- 🟢 **Aviso MCP** · uri identifica o recurso e _meta carrega categoria e versão opaca do evento (desktop/mcp-observation.cjs:78–89).
- 🟢 **Prévia GitHub** · Um ticket temporário vincula entrada, estado, projeto e vencimento. githubForks guarda uma reserva por usuário e nome de destino (desktop/github-repositories.cjs:105–111,172–200).
