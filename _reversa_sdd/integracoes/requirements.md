# Contas, permissões, ambiente e entregas · Requisitos

## Responsabilidades e regras

🟢 **R09** · Conferir a revisão para editar a política. Na abertura local explícita, o aplicativo só pode inicializar a política padrão se ela estiver ausente e a pasta passar pelas verificações. Preservar escolhas anteriores (desktop/edit-policy.cjs:65–88 e desktop/edit-policy-git.cjs:156–185).

🟢 **R10** · Comparar identidade e revisão antes do envio GitHub (desktop/github.cjs · push).

🟢 **R16** · Vincular entrega ao teste da revisão (desktop/delivery.cjs · reviewDelivery).

🟢 **R17** · Vincular a atualização ao plano autorizado (desktop/updates.cjs · perform).

## Requisito não funcional

🟢 O teste Node do plano tem limite de 900000 ms e saída máxima de 4 MiB (desktop/delivery.cjs · testEnvironment).

## Critérios de aceitação

- 🟢 R09a · Dado uma revisão válida e caminhos relativos permitidos, quando a pessoa escolhe modo limitado, então o escopo fica restrito aos padrões normalizados.
- 🟢 R09b · Dado uma política alterada, quando uma gravação usa revisão antiga, então a mudança é recusada.
- 🟢 R10a · Dado uma conta autorizada e revisão conferida, quando conta, destino, branch e commit coincidem, então o transporte pode ser chamado.
- 🟢 R10b · Dado um commit diferente, quando a comparação é refeita, então novo aceite é exigido.
- 🟢 R16a · Dado um destino e uma revisão limpa testada, quando a revisão corresponde ao teste, então a conferência retorna destino e commit.
- 🟢 R16b · Dado um teste de outra revisão, quando a entrega é avaliada, então a conferência falha.
- 🟢 R17a · Dado uma opção válida com autorização e vínculo atuais, quando a etapa é elegível, então o plano determina a sequência.
- 🟢 R17b · Dado um ticket expirado, quando o pedido chega, então a ação é recusada.

## Prioridade e rastreabilidade

🟡 Must para R09, R10, R16, R17 por controlarem o resultado principal do fluxo. Classificação técnica inferida.

🟢 `desktop/main.cjs`, `desktop/providers.cjs`, `desktop/github.cjs`, `desktop/delivery.cjs`, `desktop/updates.cjs`, `desktop/edit-policy.cjs`, `desktop/update-profile.cjs`, `desktop/store.cjs` · [Desenho](design.md) · [Verificação](tasks.md)

## Evidência operacional informada para a versão 0.1.36

🟢 CONFIRMADO pelo relato em [Q02](../questions.md). Em 17/12/2026, no Windows, o Codex consultou o catálogo de uma conta já conectada e permitiu iniciar Documentar o app, responder à entrevista e gerar os documentos desta cópia. O teste não incluiu um novo login.

O responsável não encontrou homologação operacional para GitHub, Compose ou entrega real por SSH, nem atestado de homologação formal das integrações nos registros revisados. R10, R16 e R17 descrevem controles encontrados no código. A reconstrução limpa e os 40 testes aprovados em outra cópia, incluindo contratos simulados de atualização, são evidências externas relatadas e não certificam produção.

## Revisão 0.1.40

🟢 **R22** · Cancelar apenas a tentativa de login correspondente, aguardar a liberação e preservar autorização concluída durante o cancelamento. (app/workspace.js:2958 e desktop/main.cjs:620, desktop/account-login.cjs:21–55,66–83)

🟢 **R23** · Separar escolha de conta do primeiro envio GitHub. Sem origin, conferir proprietário, escrita, repositório privado vazio e Actions desativado. Criação, desativação e envio têm decisões próprias. (app/github.js:135 e desktop/github-first.cjs:20–38,60–87,116–156)

🟢 **R24** · Validar identidade SSH e raiz Git remota antes de vincular o destino à cópia de trabalho local. (desktop/projects.cjs:42–98 e desktop/main.cjs:484–505)

🟢 **R25** · Preparar do zero somente com destino e receita ausente. Criar a receita local, respeitar a política e exigir versionamento para revisão. (desktop/deploy.cjs:37–104 e test/deploy.test.cjs:37–71)

🟢 **R26** · Revisar localmente a receita do commit e o destino. A consulta SSH é separada. Só a revisão da atualização fornece o ticket para uma etapa autorizada. (app/deploy.js:78–97, desktop/main.cjs:371–386 e desktop/updates.cjs:71–72,97–108)

🟢 **R27** · Isolar produção local do desenvolvimento. Ativar saída estática revisada em loopback, com confirmação, retorno e desligamento. Sem conector verificado, manter o acesso privado. (desktop/local-production.cjs:67–76,147–170, desktop/local-web.cjs:8,89–116 e desktop/main.cjs:350–370)

## Critérios complementares

- 🟢 R09c · A varredura isolada não habilita edição. Em raiz Git isolada, a ausência confirmada permite proteger o metadado no exclude local. Recusar um vínculo inseguro e preservar restrições anteriores ([decisão de abertura](../addenda/bug-BUG-20261219-OMHD-v001.md)).
- 🟢 R16c · Se o envio ficou sem confirmação, consultar o destino antes de qualquer repetição. Reutilizar o recibo da mesma identidade (desktop/delivery-receipt.cjs:1–31).
- 🟢 R22a · O retorno de outro login não satisfaz a tentativa atual do Codex.
- 🟢 R23a · Um 404 deixa a existência incerta. Nem criação nem envio são automáticos.
- 🟢 R24a · Recusar identidade SSH desconhecida e pasta remota fora da raiz Git.
- 🟢 R25a · Diante de receita parcial, preservar os arquivos e recusar o preparo do zero.
- 🟢 R26a · Consultar o servidor não concede autorização para executar uma etapa.
- 🟢 R27a · Sem correspondência de endereço, versão, porta e serviço saudável, recusar o início do túnel. Um ticket expirado também impede a ativação (desktop/local-access.cjs:19–64).

## Integrações na fonte local

🟢 **R30** · Distinguir vínculo, clone e fork de envio. A prévia de github.com requer confirmação da operação específica em até cinco minutos e nova conferência do estado (desktop/github-repositories.cjs:62–147).

- 🟢 R30a · Vincular exige raiz válida, origem compatível e escrita. Divergência de commits não determina qual histórico está à frente. Vincular não envia commits.
- 🟢 R30b · Admitir clone anônimo público e exigir leitura para privado. Recusar pasta ocupada, reutilização do ticket ou alteração da origem.
- 🟢 R30c · Só oferecer fork de repositório público de terceiros elegível. Se a criação estiver incerta, consultar o destino e bloquear nova criação (desktop/github-repositories.cjs:172–200).
- 🟢 R30d · Em **Ambiente e produção**, manter o [Guia da Vercel](../../CHANGELOG.md#024) fechado por padrão. Ao expandir, identificar separadamente a origem GitHub confirmada e a branch local. Indicar o que faltar sem inferir a branch de produção. A Vercel faz o deploy. Somente o clique na referência abre o navegador externo.

🟢 **R31** · Usar o executor da conta da sessão. Distinguir Codex, Google Antigravity, Claude via API, OpenRouter e Ollama local (desktop/providers.cjs:412 e desktop/sessions.cjs:721–723,802).

- 🟢 R31a · No Google, exigir confirmação do modelo exato na sessão ACP nova ou retomada. A conta ativa é gerida pelo Antigravity ([T013](../addenda/p2-antigravity.md)).
- 🟢 R31b · Rejeitar uma resposta auxiliar com modelo divergente nos adaptadores Claude, OpenRouter e Ollama (desktop/anthropic.cjs:108–111, desktop/openrouter.cjs:153,188 e desktop/ollama.cjs:96).

🟢 **R32** · No aplicativo empacotado, separar atualização do próprio desktop da atualização de servidor de R17. Conferir versão, consentimento, ociosidade e SHA-256 do pacote (desktop/main.cjs:298–312 e desktop/app-update.cjs:100–124,175–207).

- 🟢 R32a · Com atividade, aguardar antes do preparo e novamente antes de acionar o assistente.
- 🟢 R32b · Recusar divergência de versão, ausência de confirmação ou soma de verificação incorreta.
