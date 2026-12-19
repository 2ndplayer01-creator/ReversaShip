# ReversaShip 0.2.3 · Candidata local de 19/12/2026

Base pública v0.2.2. Esta revisão prepara o NSIS Windows x64 e a mesma fonte para o futuro AppImage Linux x64. Não há publicação ou instalação desta candidata.

## O que muda

- **Conexões de IA.** O seletor distingue cinco executores. As preferências das consultas auxiliares e a seleção da tarefa têm limites próprios. Mudar a preferência do projeto não migra uma conversa em curso. Veja o [comparativo](addenda/010-comparativo.md).
- **Projetos locais.** Criar ou abrir deliberadamente uma pasta sem política pode liberar a edição no projeto. Restrições salvas continuam valendo. A revisão para criar uma função verifica a documentação existente e detecta alterações após a confirmação. Veja a [política de edição](addenda/001-edicao-local.md).
- **Testes e espaço.** Claude, OpenRouter e Ollama podem pedir o teste Node versionado, com aprovação individual na revisão limpa. O empacotador confere 3,5 bilhões de bytes livres em cada destino. Há controles de espaço para builds Compose e de propriedade e inatividade para recuperar preparos locais. A limpeza da tarefa 002 continua parcial.
- **Atualização do aplicativo.** A versão empacotada pode oferecer uma versão estável posterior. O fluxo exige ação da pessoa, verifica o SHA-256 e preserva uma cópia para recuperação. A troca e a reabertura foram simuladas. Veja os [limites do atualizador](addenda/p2-atualizador.md).

## Matriz de evidências

| Conexão | Contrato na candidata | Evidência e limite |
|---|---|---|
| OpenAI · Codex | App Server e perfil do projeto, retomada pela conversa original | Referência funcional. Testes locais de conta e retomada não medem uma tarefa ChatGPT ao vivo. |
| [Claude](addenda/007-claude-api.md) | API Messages com chave própria, modelo do catálogo e histórico local cifrado | Transporte simulado. A prova anterior de janela e cofre Windows usou chave fictícia. Sem inferência Anthropic. |
| [OpenRouter](addenda/008-openrouter.md) | Chat Completions com modelo concreto e `allow_fallbacks: false` | Catálogo, respostas e erros simulados. Sem prova de roteamento ou saldo reais. |
| [Ollama](addenda/009-ollama.md) | Serviço local via App Server, modelo com tag, ferramentas e contexto adequado | A T011 exercitou edição, retomada e teste aprovado em Windows com `qwen3.5:4b` na fonte anterior. A candidata usa ensaios locais sem nova geração. |
| [Google · Antigravity](addenda/p2-antigravity.md) | A CLI oficial gerencia conta e cota. O ACP deve confirmar o modelo exato antes do envio e na retomada. Não há substituição automática | T013 simulada, incluindo recusa e cancelamento. O app não atesta titularidade, saldo nem cobrança. Sem inferência Google. |

Não há comprovação de paridade entre executores. A [T013](addenda/010-comparativo.md#t013-modelo-exato-no-antigravity) passou novamente nos 63 casos selecionados em Windows, com os sete arquivos e o TAP original conferidos por SHA-256. A homologação gráfica, o cofre e a abertura do AppImage em Linux x64 ficam para o ambiente Linux. MCP e o motor Reversa 1.3.7 de Sandeco permanecem fora das mudanças.

## Reprodução

Use Node 24 e o lockfile desta revisão. Execute `npm ci`, depois `npm test` no Windows e `npm run dist` nativamente em cada sistema. O build usa `--publish never`. Em árvore Git limpa, confira o commit e o SHA-256 no comprovante ao lado do pacote. Um AppImage extraído ainda precisa ser aberto para validar a interface.
