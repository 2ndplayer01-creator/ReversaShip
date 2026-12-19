# P2 item 6 · Google Antigravity

## Decisão vigente em 2026-12-19

Eric substituiu a exigência da T012. O Google gerencia o login, a conta ativa, o plano, a cota e os créditos. Uma mudança de conta no Antigravity pode mudar a conta usada na próxima conexão. O ReversaShip preserva a conversa e a seleção do modelo. Não há garantia de titularidade, saldo ou modalidade de cobrança pelo aplicativo.

## Como usar

1. Use o login do próprio Antigravity. A [CLI oficial reutiliza a autenticação local](https://antigravity.google/docs/ide/extensions/acp/#authentication). Se o ACP devolver `-32000`, faça login no Antigravity e recarregue os modelos.
2. Em **Casa de máquinas → Modelo do projeto**, selecione **Google · Conta gerida pelo Antigravity**. Escolha o modelo pelo nome e ID, confira o nível de raciocínio quando disponível e salve. Os demais provedores mantêm os próprios seletores de conta.
3. Ao retomar, vale a seleção original da conversa, mesmo com outra preferência no projeto. Se o modelo ficar indisponível ou o ACP não confirmar o ID, o envio para. Para usar outro modelo, faça uma escolha explícita em outro trabalho.
4. Em caso de erro de login, cota ou serviço, consulte o código e a mensagem do Antigravity. Retome quando a condição estiver resolvida. O app não reenvia o pedido automaticamente.

## Contrato do adaptador

- `desktop/antigravity-cli.cjs` localiza o executável oficial, consulta `agy acp --help` e inicia `agy acp --sandbox` com ambiente restrito. A leitura das preferências locais verifica permissões de ferramentas. O app não consulta status de login, metadados de conta, tokens, plano, consumo ou saldo. Não pede chave, injeta credenciais ou configura créditos.
- `app/workspace.js`, `desktop/main.cjs` e `desktop/sessions.cjs` mantêm o identificador anterior `antigravity-personal` apenas para encaminhar a seleção já salva. O campo histórico `personalLogin` não participa das decisões. As consultas auxiliares seguem indisponíveis nessa conexão.
- `desktop/antigravity.cjs` obtém o catálogo em diretório vazio temporário, sem prompt. No trabalho usa JSON-RPC por stdio. O início usa `session/new` e a retomada em outro processo exige suporte a `session/load` sobre o ID original. Uma recusa não cria nova conversa.
- A sessão deve anunciar o modelo em [configOptions do ACP v1](https://agentclientprotocol.com/protocol/v1/session-config-options). O cliente encontra o ID exato entre as opções simples ou agrupadas e usa o `configId` anunciado em `session/set_config_option`. Exige o mesmo `currentValue` na resposta completa e depois de aplicar o nível de raciocínio. Um catálogo legado sem opção confirmável, resposta vazia ou modelo divergente impede o prompt.
- Na sessão aberta, cada turno posterior reaplica a seleção e confere o resultado. O cliente valida também o estado após o registro de despacho. Uma notificação divergente antes do prompt impede o envio. Durante a geração, o cliente solicita cancelamento e descarta a resposta. O cancelamento não garante estorno de uso já ocorrido.
- Permanece o modo de aprovação padrão. Hooks detectados e permissões automáticas são recusados. Leitura, busca e edição continuam sujeitas a validação de caminhos e aprovação pontual. Para editar, o app confere a política do Reversa antes e depois da decisão. Sem comandos, permissões permanentes ou imagens.

## Verificação e retomada

A [T013 do comparativo](010-comparativo.md#t013-modelo-exato-no-antigravity) registra a simulação local e substitui as condições da T012. O roteiro de teste está em [test/antigravity.test.cjs](../../test/antigravity.test.cjs). Consulte o relatório TAP (local · `.reversa/010-janela/continuidade/t013-tests.tap`) e o mapa de hashes (local · `.reversa/010-janela/continuidade/windows-t013.json`) antes do empacotamento. Não houve uso real do Google nem homologação gráfica nesta rodada.
