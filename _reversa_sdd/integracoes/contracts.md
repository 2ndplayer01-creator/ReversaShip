# Contas, permissões, ambiente e entregas · Contratos locais

🟢 environment retorna source, managed, lastTest e lastDelivery. production-review e production-send se destinam ao fluxo simples.

🟢 github-push compara account, url, branch e commit. github-first trata o primeiro envio. update-review antecede update-step com id, ticket, confirmed e step. Erros passam pela ponte IPC como error.

🟢 Fontes · `desktop/main.cjs`, `desktop/providers.cjs`, `desktop/github.cjs`, `desktop/delivery.cjs`, `desktop/updates.cjs`, `desktop/edit-policy.cjs`, `desktop/update-profile.cjs`, `desktop/store.cjs`

🟢 cancel-account-login recebe attempt. environment inclui deployNotice. deploy-inspect indica absent, partial ou reviewed. deploy-prepare grava a receita. deploy-probe recebe id e eventual confirmedHash. local-production consulta, local-prepare prepara e local-web controla o site. local-access e local-switch dependem de conector (desktop/main.cjs:350–386,620).

🟢 R30 · github-repos recebe account e page. github-preview recebe key, mode, account, url e folder conforme o fluxo. github-confirm confere ticket, action e projeto para vínculo. github-cancel invalida a prévia ou pede interrupção (desktop/main.cjs:689–699 e desktop/github-repositories.cjs:105–132).

🟢 R30d · A chamada interna `github-info(key)` de GitHub do projeto continua igual. Para o guia, `github-info({key, localOnly: true})` usa `inspectLocal` e retorna apenas `repository` (dono/nome de `local.origin`) e `branch`. Cada campo pode ser nulo. A leitura dispensa `publicationInfo` e consultas de conta. O clique usa `docs-link` com a URL fixa `https://vercel.com/docs/git` (desktop/main.cjs e app/workspace.js, função `vercelGuide`).

🟢 R31 · settings.acct referencia a conta. O provedor determina o driver. A sessão Google confere o identificador selecionado na configuração ACP (desktop/sessions.cjs:721–723,802 e desktop/antigravity.cjs:139–155).

🟢 R32 · app-update-check consulta a oferta. app-update-notes abre as notas. app-update-install exige version e confirmed. A distribuição de desenvolvimento retorna null para a consulta (desktop/main.cjs:298–312 e desktop/app-update.cjs:179–193).
