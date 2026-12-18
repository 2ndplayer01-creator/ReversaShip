# Contas, permissões, ambiente e entregas · Contratos locais

🟢 environment retorna source, managed, lastTest e lastDelivery. production-review e production-send se destinam ao fluxo simples.

🟢 github-push compara account, url, branch e commit. github-first trata o primeiro envio. update-review antecede update-step com id, ticket, confirmed e step. Erros passam pela ponte IPC como error.

🟢 Fontes · `desktop/main.cjs`, `desktop/providers.cjs`, `desktop/github.cjs`, `desktop/delivery.cjs`, `desktop/updates.cjs`, `desktop/edit-policy.cjs`, `desktop/update-profile.cjs`, `desktop/store.cjs`

🟢 cancel-account-login recebe attempt. environment inclui deployNotice. deploy-inspect indica absent, partial ou reviewed. deploy-prepare grava a receita. deploy-probe recebe id e eventual confirmedHash. local-production consulta, local-prepare prepara e local-web controla o site. local-access e local-switch dependem de conector (desktop/main.cjs:206–238,336–342,447–448).
