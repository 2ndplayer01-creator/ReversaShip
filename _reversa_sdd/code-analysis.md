# Análise de código · Windows 0.1.36

> **Atualização 0.1.44:** as referências à cópia manual de documentos e a applyDocuments registram o funcionamento anterior. A edição atual lê os originais e não executa essa cópia.

🟢 CONFIRMADO por leitura estática. Os efeitos descritos dependem do ambiente e das autorizações.

## Pastas, visibilidade e espaço no PC

Em app/workspace.js (runFolderScan, localProjectForm, chooseProjects), criar combina a pasta pai com um nome válido. Abrir usa a pasta selecionada e reaproveita um cadastro conhecido. A raiz padrão ou um grupo reconhecido direciona ao menu. O seletor desktop cancelado devolve null. Embora o formulário mencione rede, folderAt exige caminho absoluto real de diretório com letra de unidade no Windows. Com chave de projeto, pick-folder admite apenas descendente e devolve um padrão relativo terminado em /**.

discover ignora links de diretório, dependências, saídas e diretórios técnicos. Tolera EACCES, EPERM e ENOENT em filhos. A varredura compara nomes sem distinguir caixa. Uma pasta com documentos md, txt ou pdf, sem entrada própria e com pelo menos dois filhos com entrada pode suscitar dúvida de agrupamento. Uma entrada aninhada pode exigir decisão entre parte e projeto independente. O histórico de nomes novos não é um inventário de exclusões.

tree liga componentes inteiros de caminho ao ancestral conhecido mais próximo. Um grupo com trabalho próprio, decisão de projeto ou ponto de entrada pode também ter uma folha própria. Salvar em Projetos no menu altera IDs ocultos. Grupos admitem seleção parcial e a marcação em bloco alcança descendentes. Grupos vazios somem. Mostrar todos recompõe a seleção e Mostrar projetos ocultos recupera o diálogo quando a lateral fica vazia.

Em desktop/storage.cjs, startupCache só tenta limpar o cache HTTP da sessão local correspondente. Perfil divergente, links, arquivos desconhecidos ou erro protegem o cache. Trabalho, aprovação, transferência ou atualização incerta podem adiar a limpeza. O painel Espaço no PC separa espaço livre, cache e cópias. inventory limita a medição a 10 mil descendentes por item. Uma candidata precisa ser padrão, anterior à completa mais recente e sem prefixo de data posterior. A revisão verifica ZIP e SHA-256 de programa e perfil nas duas cópias, solicita confirmação nativa e repete as verificações e a comparação de assinaturas. Mudança, cancelamento ou atividade impedem o descarte. Só a escolhida segue à Lixeira. O espaço pode continuar ocupado até o esvaziamento.

- `app/project-list.js` · `tree(base, folders, projects, current, scan)` → linhas e chaves de grupos
- `app/project-list.js` · `visible(rows, hidden)` → árvore filtrada
- `desktop/projects.cjs` · `folderAt(input)` → Promise de diretório real
- `desktop/storage.cjs` · `recycle(root, name, blocked, confirm, trash)` → Promise booleana ou erro

[Fluxograma](flowcharts/projetos.md)

## Tarefas e filtros da Casa de máquinas

view percorre o registro. Arquivados fora da sessão atual vão para Arquivados em ordem de arquivamento decrescente. heldWith retém pedidos vinculados. Resultados encerrados ou interrompidos entram no histórico por data de término ou criação. classify separa revisão, alertas, premissas ainda não vistas, decisão, fila, ideia, sugestão e pendência. A tarefa atual não se repete em Pendentes. Uma entrega pode ter ação pendente e histórico. projectTasks agrega fila e achados e ordena por prioridade (P0 antes de P3, sem prioridade depois no rank). Pode indicar Aguarda documentação.

canArchive recusa bloqueadores, substituídos, pedidos do Reversa e alertas nativos. Fora da sessão aceita Para continuar, Pausada, Bloqueada, Interrompida ou Pendente sem heldWith. A sessão atual precisa estar ociosa, sem resultado, envio, turno, retomada ou ramificação em curso. archiveWork guarda referência de sessão, opções, rascunho e, quando cabível, pergunta pausada. Restaurar devolve à lista sem executar.

roomFilter cria um mapa por ID. A busca segue heldWith antes de parent, com conjunto de visitados contra ciclos. Arquivamento, Encerrada ou Encerrado pela sessão excluem o ramo. Sem runId reconhecido, outcome Encerrada ou último passo done também elimina a tarefa. Pausa e interrupção isoladas não a eliminam. Para passos, future e done saem, assim como eventos fechados ou ligados a ramo excluído por tarefa, dono ou chave composta do item. A lista de eventos visíveis é invertida. Nomes iguais não criam vínculo.

- `app/work-manager.js` · `view(p)` → projeção por estado
- `app/project-list.js` · `roomFilter(ledger=[])` → predicados task e step
- `app/workspace.js` · `canArchive(p, t)` → booleano

[Fluxograma](flowcharts/tarefas.md)

## Trabalho, sessão e Casa de máquinas

A navegação em app/workspace.js:1878 associa Trabalho a Projeto e Sessão, Tarefas ao registro, Documentação também a Site e Casa de máquinas a Modelos. A troca de projeto conserva Tarefas ou Modelos, volta de Site para Documentação e nos demais casos aponta para Projeto. Trabalho volta à sessão se houver etapa ativa.

flowAgent e entryForSession distinguem pedido livre de skill. Em criação automática, reversa-new recebe expresso. Documentação e ciclo completo de função escolhem as variantes autônomas. Migração e site automáticos recebem --auto. Um bug com ID pode seguir para reversa-debugger-fix. A preferência por dúvidas em arquivo preserva decisões bloqueantes.

Desktop mantém sessões e eventos. O interpretador captura, classifica e apresenta o retorno. Se a classificação falhar, preserva o texto. Um github_push inicia uma tratativa própria. Uma conclusão de documentação sem as cinco fases concluídas e pending vazio não basta. Em criação, projectDocumented também reconhece estágio done com PRD e Markdown em sdd. Na UI, complete privilegia sessionDocumented booleano e, como alternativa, exige verificação e cobertura de todas as partes não vazias. needsCoverage inclui função e correção convencional, exceto inspeção.

Casa de máquinas prioriza seleção válida, tarefa atual, sessão correspondente, último rastro e fila. Exibe especialistas, modelos e atividade. O progresso e o estado entre etapas são sinais de acompanhamento. simulateStep e exemplos de fluxo em workspace.js não comprovam ações de uma sessão desktop.

- `app/workspace.js` · `entryForSession(kind, path, opts, record)` → entrada customizada ou skill e argumentos
- `desktop/interpreter/index.cjs` · `resolveTurn(receipt, context)` → decisão e controle visual
- `desktop/sessions.cjs` · `documentComplete(state)` → booleano

[Fluxograma](flowcharts/trabalho.md)

## Documentação, respostas e site

docView distingue ausência de documentos, consulta e preparação ou abertura do site. options usa o primeiro título de nível 1, senão o nome do arquivo. Repetições recebem o caminho. A renderização Markdown desliga HTML e imagens. resolveLink distingue fragmentos, linha e caminho, rejeita caminho Windows alheio e separa links externos. docs-link exige HTTPS sem usuário ou senha. Diagramas Mermaid usam quadro com sandbox e imagem de retorno. A leitura do código do diagrama é alternativa à prévia.

readDocumentationReview reconhece seções H2/H3 e campo Resposta ou Answer fora de blocos de código. A presença de texto salvo difere de aplicação confirmada no contexto. A gravação rejeita revisão divergente, ID repetido, desconhecido ou não pendente e resposta vazia. A política file não elimina autorizações.

collectDocuments considera até 500 arquivos Markdown com limite de leitura de 512 KiB por arquivo e profundidade solicitada de 64. Aplicar na pasta do projeto é uma cópia explícita para Documentação ReversaShip. O nome achata subpastas, o modo wx preserva arquivos existentes e colisões contam como preservadas. Essa ação não foi acionada. O site local tem saída própria em _reversa_docs.

- `app/documentation.js` · `resolveLink(href, section, folder)` → destino externo ou arquivo com posição
- `desktop/documentation-review.cjs` · `fillDocumentationAnswers(review, revision, answers)` → Markdown atualizado ou erro
- `desktop/projects.cjs` · `applyDocuments(project, documents)` → Promise com copied, preserved e folder

[Fluxograma](flowcharts/documentacao.md)

## Contas, permissões, ambiente e entregas

main.handle valida janela e URL remetente antes do callback. preload só expõe métodos enumerados e eventos. O mapa driverFor associa Codex, Google Antigravity, Claude por API, OpenRouter e Ollama aos executores locais. Consulte o [comparativo de conexões](addenda/010-comparativo.md). Catálogos demonstrativos não confirmam conexão. A política de edição exige ação direta, revisão atual e, em modo limitado, caminhos relativos normalizados sem travessia.

GitHub distingue primeiro envio privado e envio vinculado. push confere conta, URL, branch e commit novamente. Produção por SSH vincula um destino a uma cópia local. environmentSource prioriza .reversaship/compose.yaml sobre .reversaship-local/compose.yaml. Sem receita, a partida automática falha. O teste Compose usa o serviço testes. O método Node de plano exige relatório TAP com aprovações, sem falhas, cancelamentos, omissões ou pendências. A revisão precisa permanecer limpa e estável para vincular o teste.

O envio simples exige alvo e commit testado, confere destino e revisão novamente e envia uma referência de release. Isso não atesta ativação. Com .reversaship/delivery.json configurado, requireSimpleDelivery bloqueia o atalho. Updates confere opção, validade e confirmação. A sequência comum cobre teste, pré-verificação, backup, restauração, preparação, ativação e verificação. O ensaio privado limita a sequência a teste, preparação, pré-verificação, backup e restauração. Retorno exige sua própria verificação. Escrita com resultado incerto requer consulta antes de prosseguir.

- `desktop/main.cjs` · `handle(name, callback)` → registro IPC
- `desktop/delivery.cjs` · `reviewDelivery(project, test, plan)` → Promise com commit, title e destination
- `desktop/edit-policy.cjs` · `savePolicy(folder, options)` → Promise de política atualizada

[Fluxograma](flowcharts/integracoes.md)