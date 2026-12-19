# P2 · OpenRouter na IA do ReversaShip

18/12/2026 · Pedido personalizado · 003-openrouter-interno · [Integrações](../integracoes/requirements.md)

## Registrar e distinguir contas

1. Em **Contas conectadas**, clique em **Vincular conta de IA** e escolha **OpenRouter**.
2. Dê um nome exclusivo à conta, informe a chave existente no campo protegido e clique em **Conectar conta**. Repita para outras contas. O nome identifica a conexão local.
3. Em **IA do ReversaShip**, clique em **Configurar** na função desejada. Selecione a conta, confira o ID completo do modelo e salve. **Sugestões de resposta** atende a **Me ajude a responder**. **Interpretação de perguntas** pode consultar o modelo automaticamente quando o formato de uma pergunta é ambíguo.

O OpenRouter tem [cobrança própria](https://openrouter.ai/pricing). Uma consulta a um modelo pago pode consumir saldo da conta selecionada. O cadastro consulta a credencial e o catálogo lista modelos, sem gerar texto. O app não compra créditos nem reproduz o painel financeiro.

## Escolhas e falhas

Cada preferência global conserva provedor, conta e ID integral do modelo. **Usar o modelo da tarefa** remove a preferência daquela função. Mantêm-se os limites de Ollama local e Antigravity. Uma conta desconectada exige nova escolha. Registrar o mesmo nome novamente gera outro identificador.

O adaptador consulta o [catálogo](https://openrouter.ai/docs/api/api-reference/models/get-models) e oferece IDs concretos no formato autor/modelo, inclusive com sufixo de gratuidade, que declaram suporte a [respostas estruturadas](https://openrouter.ai/docs/guides/features/structured-outputs). Roteadores automáticos e presets ficam fora. O catálogo não garante acesso. Se o modelo sumir, o acesso falhar ou o retorno divergir, confira a mensagem na própria função. A consulta não troca de modelo, conta ou provedor. A plataforma escolhe o endpoint inicial do modelo. O adaptador desativa alternativas e exige suporte aos parâmetros solicitados. Cancelar localmente não garante estorno.

## Proteção e isolamento

A [autenticação oficial](https://openrouter.ai/docs/api/reference/authentication) usa Bearer por HTTPS. O preload lê o campo de senha apenas no clique confiável, limpa o campo e envia a credencial ao processo principal pelo canal de cadastro. O processo principal valida a [chave atual](https://openrouter.ai/docs/api/api-reference/api-keys/get-current-key). Só a cifra vinculada ao ID fica no registro da conta. A desconexão remove essa cifra do registro ativo. A janela recebe apenas os metadados públicos da conta.

O [safeStorage do Electron](https://www.electronjs.org/docs/latest/api/safe-storage) deve estar disponível. No Windows, o app usa a API assíncrona. No Linux, usa a API síncrona vinculada ao backend identificado, limitada a GNOME Libsecret ou KWallet. Recusa basic_text, backend desconhecido e cofre indisponível. A API síncrona está obsoleta e sua compatibilidade deve ser revista antes de atualizar o Electron. A proteção em repouso tem os limites da conta do sistema operacional.

As auxiliares enviam o conteúdo previsto em seus contratos ao serviço externo. O adaptador recebe as instruções e os esquemas existentes. Não inicia processos, abre sessão de trabalho, grava no projeto ou oferece ferramentas ao modelo.

## Modelo do projeto

Na Casa de máquinas, escolha a conta OpenRouter e um modelo com suporte a ferramentas e saída estruturada. O [executor de tarefas](008-openrouter.md) conserva essa escolha até o fim da sessão. A disponibilidade depende da conta e do catálogo atual.

## Validação e retomada

No Windows, 10 testes de `node --test test/openrouter.test.cjs` passaram com credenciais sintéticas, transporte, cofres, DOM e IPC simulados. Outras 75 verificações passaram em grupos, com repetições para junções e limpeza de pastas temporárias. Não houve uso de conta real, execução gráfica, homologação nativa do cofre, instalação, publicação ou geração paga. A suíte geral Medallion continua com duas suítes anteriores sem classificação, de Claude e Docker.

A tarefa 003 registra ações e evidências em `_reversa_forward/003-openrouter-interno/`. A tarefa 002 permanece disponível em paused-features, com estágio interno original, retomada em coding-em-progresso e 28 ações abertas. A documentação mantém o nível completo e os pontos de retomada históricos.
