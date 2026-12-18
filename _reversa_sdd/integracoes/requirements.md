# Contas, permissões, ambiente e entregas · Requisitos

## Responsabilidades e regras

🟢 **R09** · Exigir revisão atual da política de edição (desktop/edit-policy.cjs · savePolicy).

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

🟢 **R22** · Cancelar apenas a tentativa de login correspondente, aguardar a liberação e preservar autorização concluída durante o cancelamento. (app/workspace.js:2878, desktop/account-login.cjs:21–55,66–83)

🟢 **R23** · Separar escolha de conta do primeiro envio GitHub. Sem origin, conferir proprietário, escrita, repositório privado vazio e Actions desativado. Criação, desativação e envio têm decisões próprias. (app/github.js:84–145 e desktop/github-first.cjs:75–87,102–156)

🟢 **R24** · Validar identidade SSH e raiz Git remota antes de vincular o destino à cópia de trabalho local. (desktop/projects.cjs:42–98 e desktop/main.cjs:313–335)

🟢 **R25** · Preparar do zero somente com destino e receita ausente. Criar a receita local, respeitar a política e exigir versionamento para revisão. (desktop/deploy.cjs:37–104 e test/deploy.test.cjs:37–71)

🟢 **R26** · Revisar localmente a receita do commit e o destino. A consulta SSH é separada. Só a revisão da atualização fornece o ticket para uma etapa autorizada. (app/deploy.js:78–97, desktop/main.cjs:225–240 e desktop/updates.cjs:71–72,97–108)

🟢 **R27** · Isolar produção local do desenvolvimento. Ativar saída estática revisada em loopback, com confirmação, retorno e desligamento. Sem conector verificado, manter o acesso privado. (desktop/local-production.cjs:67–76,112–153, desktop/local-web.cjs:8,83–116 e desktop/main.cjs:206–223)
