# Contas, permissões, ambiente e entregas · Desenho técnico

## Interface e dependências

🟢 `desktop/main.cjs`, `desktop/providers.cjs`, `desktop/github.cjs`, `desktop/delivery.cjs`, `desktop/updates.cjs`, `desktop/edit-policy.cjs`, `desktop/update-profile.cjs`, `desktop/store.cjs`

- 🟢 handle(name, callback) → registro IPC
- 🟢 reviewDelivery(project, test, plan) → Promise com commit, title e destination
- 🟢 savePolicy(folder, options) → Promise de política atualizada

## Fluxos e alternativas

🟢 main.handle valida janela e URL remetente antes do callback. preload só expõe métodos enumerados e eventos. O mapa driverFor contém OpenAI via Codex. Google e OpenRouter estão marcados planned. Catálogos demonstrativos não confirmam conexão. A política de edição exige ação direta, revisão atual e, em modo limitado, caminhos relativos normalizados sem travessia.

🟢 GitHub distingue primeiro envio privado e envio vinculado. push confere conta, URL, branch e commit novamente. Produção por SSH vincula um destino a uma cópia local. environmentSource prioriza .reversaship/compose.yaml sobre .reversaship-local/compose.yaml. Sem receita, a partida automática falha. O teste Compose usa o serviço testes. O método Node de plano exige relatório TAP com aprovações, sem falhas, cancelamentos, omissões ou pendências. A revisão precisa permanecer limpa e estável para vincular o teste.

🟢 O envio simples exige alvo e commit testado, confere destino e revisão novamente e envia uma referência de release. Isso não atesta ativação. Com .reversaship/delivery.json configurado, requireSimpleDelivery bloqueia o atalho. Updates confere opção, validade e confirmação. A sequência comum cobre teste, pré-verificação, backup, restauração, preparação, ativação e verificação. O ensaio privado limita a sequência a teste, preparação, pré-verificação, backup e restauração. Retorno exige sua própria verificação. Escrita com resultado incerto requer consulta antes de prosseguir.

## Estado e sinais observáveis

- 🟢 Workspace · workspace.json reúne mapas accounts, projects e sessions, inicialmente vazios, e view inicialmente nula. A fila de gravação serializa substituições e tenta novamente em erros transitórios do Windows.
- 🟢 Política · revision identifica a versão lida. mode blocked, limited ou project deriva de allowLegacyEdits booleano e allowedPaths opcional de padrões relativos.
- 🟢 Entrega · localTest registra at, commit ou nulidade e report, ou erro. production descreve o destino. updateRuns associa plano a progresso, opções pendentes, falha e etapas concluídas.

[Fluxograma](../flowcharts/integracoes.md) · [Contratos](contracts.md)