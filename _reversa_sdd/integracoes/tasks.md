# Contas, permissões, ambiente e entregas · Verificações de manutenção

🟡 Ordem sugerida para testes com dados sintéticos e adaptadores simulados. Os itens não indicam execução.

## 1 · R09

- [ ] 🟢 Reproduzir o contrato de desktop/edit-policy.cjs · savePolicy. Exigir revisão atual da política de edição.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado uma política alterada, quando uma gravação usa revisão antiga, então a mudança é recusada.
- 🟢 Critério de pronto · Dado uma revisão válida e caminhos relativos permitidos, quando a pessoa escolhe modo limitado, então o escopo fica restrito aos padrões normalizados.

## 2 · R10

- [ ] 🟢 Reproduzir o contrato de desktop/github.cjs · push. Comparar identidade e revisão antes do envio GitHub.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado um commit diferente, quando a comparação é refeita, então novo aceite é exigido.
- 🟢 Critério de pronto · Dado uma conta autorizada e revisão conferida, quando conta, destino, branch e commit coincidem, então o transporte pode ser chamado.

## 3 · R16

- [ ] 🟢 Reproduzir o contrato de desktop/delivery.cjs · reviewDelivery. Vincular entrega ao teste da revisão.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado um teste de outra revisão, quando a entrega é avaliada, então a conferência falha.
- 🟢 Critério de pronto · Dado um destino e uma revisão limpa testada, quando a revisão corresponde ao teste, então a conferência retorna destino e commit.

## 4 · R17

- [ ] 🟢 Reproduzir o contrato de desktop/updates.cjs · perform. Vincular a atualização ao plano autorizado.
- [ ] 🟢 Conferir o caso de recusa ou exceção. Dado um ticket expirado, quando o pedido chega, então a ação é recusada.
- 🟢 Critério de pronto · Dado uma opção válida com autorização e vínculo atuais, quando a etapa é elegível, então o plano determina a sequência.

[Cenários completos](requirements.md)