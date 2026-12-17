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