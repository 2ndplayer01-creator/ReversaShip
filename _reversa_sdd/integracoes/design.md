# Contas, permissões, ambiente e entregas · Desenho técnico

## Interface e dependências

🟢 `desktop/main.cjs`, `desktop/providers.cjs`, `desktop/github.cjs`, `desktop/delivery.cjs`, `desktop/updates.cjs`, `desktop/edit-policy.cjs`, `desktop/update-profile.cjs`, `desktop/store.cjs`

- 🟢 handle(name, callback) → registro IPC
- 🟢 reviewDelivery(project, test, plan) → Promise com commit, title e destination
- 🟢 savePolicy(folder, options) → Promise de política atualizada

## Fluxos e alternativas

🟢 main.handle valida janela e URL remetente antes do callback. preload só expõe métodos enumerados e eventos. O mapa driverFor associa Codex, Google Antigravity, Claude por API, OpenRouter e Ollama aos executores locais. Consulte o [comparativo de conexões](../addenda/010-comparativo.md). Catálogos demonstrativos não confirmam conexão. A política de edição exige ação direta, revisão atual e, em modo limitado, caminhos relativos normalizados sem travessia.

🟢 GitHub distingue primeiro envio privado e envio vinculado. push confere conta, URL, branch e commit novamente. Produção por SSH vincula um destino a uma cópia local. environmentSource prioriza .reversaship/compose.yaml sobre .reversaship-local/compose.yaml. Sem receita, a partida automática falha. O teste Compose usa o serviço testes. O método Node de plano exige relatório TAP com aprovações, sem falhas, cancelamentos, omissões ou pendências. A revisão precisa permanecer limpa e estável para vincular o teste.

🟢 O envio simples exige alvo e commit testado, confere destino e revisão novamente e envia uma referência de release. Isso não atesta ativação. Com .reversaship/delivery.json configurado, requireSimpleDelivery bloqueia o atalho. Updates confere opção, validade e confirmação. A sequência comum cobre teste, pré-verificação, backup, restauração, preparação, ativação e verificação. O ensaio privado limita a sequência a teste, preparação, pré-verificação, backup e restauração. Retorno exige sua própria verificação. Escrita com resultado incerto requer consulta antes de prosseguir.

## Estado e sinais observáveis

- 🟢 Workspace · workspace.json reúne mapas accounts, projects e sessions, inicialmente vazios, e view inicialmente nula. A fila de gravação serializa substituições e tenta novamente em erros transitórios do Windows.
- 🟢 Política · revision identifica a versão lida. mode blocked, limited ou project deriva de allowLegacyEdits booleano e allowedPaths opcional de padrões relativos.
- 🟢 Entrega · localTest registra at, commit ou nulidade e report, ou erro. production descreve o destino. updateRuns associa plano a progresso, opções pendentes, falha e etapas concluídas.

[Fluxograma](../flowcharts/integracoes.md) · [Contratos](contracts.md)

## Revisão 0.1.40

🟢 R22 · O formulário envia o identificador da tentativa. O desktop serializa logins, cancela pelo loginId do provedor e ignora retornos alheios. Cancelar não solicita logout (desktop/account-login.cjs:21–83).

🟢 R23 · Uma conta sugerida pode ser associada ao projeto automaticamente (app/workspace.js:2943–2961). O envio continua separado. Sem origin, a revisão identifica commit e branch. Se o repositório surgir depois da consulta, a criação é recusada (test/github-first.test.cjs:74–149). Com vínculo, vale R10.

🟢 R24–R26 · A chave é opcional, e a senha fica no OpenSSH (app/workspace.js:2985–3002). A conexão verifica a identidade do servidor e a raiz Git. Em Preparar deploy, a ausência de receita permite preparar .reversaship/delivery.json. O modo manual é explícito. O executor na pasta exige escolha por destino e SHA-256 conferido fora do repositório (desktop/deploy.cjs:78–104). Revisar compara destino, receita e teste versionados. Conferir servidor é outra ação, que pode registrar confiança no executor. Ensaio bloqueia ativação e o modo manual exige comprovantes (linhas 113–135). R16 trata do envio simples e R17 da atualização gerenciada.

🟢 R27 · Deploy local separa os arquivos de desenvolvimento e de produção. A pasta estática explícita com index.html passa por compilação e conferência do hash contra o commit. A troca reverte em caso de falha HTTP. O servidor escuta em 127.0.0.1. O texto sobre túnel não executa comando e a instância padrão não recebe conector (desktop/static-site.cjs:19–61, desktop/local-web.cjs:8,83–116, desktop/local-access.cjs:9–22 e desktop/main.cjs:206).
