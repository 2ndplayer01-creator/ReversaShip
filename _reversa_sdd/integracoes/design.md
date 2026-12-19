# Contas, permissões, ambiente e entregas · Desenho técnico

## Interface e dependências

🟢 `desktop/main.cjs`, `desktop/providers.cjs`, `desktop/github.cjs`, `desktop/delivery.cjs`, `desktop/updates.cjs`, `desktop/edit-policy.cjs`, `desktop/update-profile.cjs`, `desktop/store.cjs`

- 🟢 handle(name, callback) → registro IPC
- 🟢 reviewDelivery(project, test, plan) → Promise com commit, title e destination
- 🟢 savePolicy(folder, options) → Promise de política atualizada

## Fluxos e alternativas

🟢 main.handle valida janela e URL remetente antes do callback. preload só expõe métodos enumerados e eventos. O mapa driverFor associa Codex, Google Antigravity, Claude por API, OpenRouter e Ollama aos executores locais. Consulte o [comparativo de conexões](../addenda/010-comparativo.md). Catálogos demonstrativos não confirmam conexão. O ajuste manual da política exige revisão atual e, em modo limitado, caminhos relativos normalizados sem travessia. Na abertura deliberada, open-edit-policy exige exclusividade e ausência de sessões ou aprovações conflitantes. A publicação do padrão ausente em raiz Git depende da verificação do repositório, índice, HEAD e exclusão local (app/workspace.js:1945–1955 e desktop/main.cjs:453–468).

🟢 GitHub distingue primeiro envio privado e envio vinculado. push confere conta, URL, branch e commit novamente. Produção por SSH vincula um destino a uma cópia local. environmentSource prioriza .reversaship/compose.yaml sobre .reversaship-local/compose.yaml. Sem receita, a partida automática falha. O teste Compose usa o serviço testes. O método Node de plano exige relatório TAP com aprovações, sem falhas, cancelamentos, omissões ou pendências. A revisão precisa permanecer limpa e estável para vincular o teste.

🟢 O envio simples exige alvo e commit testado, confere destino e revisão novamente e envia uma referência de release. Isso não atesta ativação. Com .reversaship/delivery.json configurado, requireSimpleDelivery bloqueia o atalho. Updates confere opção, validade e confirmação. A sequência comum cobre teste, pré-verificação, backup, restauração, preparação, ativação e verificação. O ensaio privado limita a sequência a teste, preparação, pré-verificação, backup e restauração. Retorno exige sua própria verificação. Escrita com resultado incerto requer consulta antes de prosseguir.

## Estado e sinais observáveis

- 🟢 Workspace · workspace.json reúne mapas accounts, projects e sessions, inicialmente vazios, e view inicialmente nula. A fila de gravação serializa substituições e tenta novamente em erros transitórios do Windows.
- 🟢 Política · revision identifica a versão lida. mode blocked, limited ou project deriva de allowLegacyEdits booleano e allowedPaths opcional de padrões relativos.
- 🟢 Entrega · localTest registra at, commit ou nulidade e report, ou erro. production descreve o destino. updateRuns associa plano a progresso, opções pendentes, falha e etapas concluídas.

[Fluxograma](../flowcharts/integracoes.md) · [Contratos](contracts.md)

## Revisão 0.1.40

🟢 R22 · No login do Codex, o formulário envia o identificador da tentativa. O desktop serializa logins, cancela pelo loginId do provedor e ignora retornos alheios. Cancelar não solicita logout (desktop/account-login.cjs:21–83).

🟢 R23 · Uma conta sugerida pode ser associada ao projeto automaticamente (app/workspace.js:3027–3029). O envio continua separado. Sem origin, a revisão lista branches com ponta em commit sem pais e respeita o commit fixado (desktop/github-first.cjs:20–38). Se o repositório surgir depois da consulta, a criação é recusada (test/github-first.test.cjs:74–149). Com vínculo, vale R10.

🟢 R24–R26 · A chave é opcional, e a senha fica no OpenSSH (app/workspace.js:3103 e desktop/projects.cjs:42–61). A conexão verifica a identidade do servidor e a raiz Git. Em Preparar deploy, a ausência de receita permite preparar .reversaship/delivery.json. O modo manual é explícito. O executor na pasta exige escolha por destino e SHA-256 conferido fora do repositório (desktop/deploy.cjs:78–104). Revisar compara destino, receita e teste versionados. Conferir servidor é outra ação, que pode registrar confiança no executor. Ensaio bloqueia ativação e o modo manual exige comprovantes (linhas 113–135). R16 trata do envio simples e R17 da atualização gerenciada.

🟢 R27 · Deploy local separa os arquivos de desenvolvimento e de produção. A pasta estática explícita com index.html passa por compilação e conferência do hash contra o commit. A troca reverte em caso de falha HTTP. O servidor escuta em 127.0.0.1. O desktop instancia CloudflareLocal. A escolha explícita passa por LocalAccess, que confere origem HTTPS, serviço estático isolado e saudável, porta local e commit. Iniciar exige confirmação e ticket de dois minutos, com nova conferência. Desligar é uma operação própria (desktop/main.cjs:350–370, desktop/local-access.cjs:19–64 e desktop/cloudflare-local.cjs:58–143).

## Fluxos e limites atuais

🟢 R30 · A confirmação consome o ticket e recalcula a prévia. Para vínculo, confere novamente a raiz antes de associar origin. Para clone, valida a pasta nova ou vazia e prepara a cópia ao lado do destino. No fork, reserva a tentativa no perfil antes do pedido remoto. Ver [014](../../CHANGELOG.md#024), desktop/github-local.cjs:18–85 e desktop/github-clone.cjs:7–85.

🟢 R31 · driverFor escolhe o adaptador. Google confere o modelo após selecionar a opção ACP e antes do envio (desktop/antigravity.cjs:42–50,88–117,139–155,225–247). Claude e OpenRouter usam ApiSession. Ollama confere a identidade local e as capacidades (desktop/providers.cjs:345–350,389–412). A ajuda à resposta consulta metadados da pergunta (desktop/answer-help.cjs:133–156). A disponibilidade do adaptador não comprova acesso ao serviço.

🟢 R32 · A oferta considera Windows e Linux x64. A preparação valida o arquivo específico da versão. O assistente recebe o pacote após a segunda espera por ociosidade. A janela sinaliza a reabertura e informa se não conseguiu confirmá-la (desktop/app-update.cjs:16–25,100–137,175–207 e desktop/main.cjs:753–759). Consulte o [adendo do atualizador](../addenda/p2-atualizador.md).

🟢 R10 e R16 · No envio vinculado, push confere conta, URL, branch e commit. O transporte inspeciona a árvore do commit e bloqueia itens proibidos ou maiores que 100 MiB. Os registros githubTransfer e sshTransfer separam as operações e permitem consultar o destino se houver pendência (desktop/github.cjs:220–230,260–263, desktop/git-hygiene.cjs:19–42, desktop/main.cjs:552–559 e desktop/delivery-receipt.cjs:1–31).
