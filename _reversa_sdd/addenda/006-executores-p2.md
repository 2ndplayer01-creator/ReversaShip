# 006-executores-p2 · Tarefas Claude e OpenRouter · 2026-12-18 · legado

## Vigência
Vigente desde 2026-12-18.

## Resumo da entrega
Quatro ações locais concluídas. **Os dois executores continuam desligados.** A seleção de uma sessão anterior prevalece sobre o modelo atual do projeto. Uma sessão anterior sem configuração não herda a nova. O bloqueio antecede o registro de trabalho. As consultas auxiliares permanecem independentes.

## Impacto por artefato da extração
| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | regra-alterada | Sessions.checkExecutor recusa também Claude antes de iniciar ou recuperar. |
| [Domínio](../domain.md#regras-confirmadas-na-fonte) | Regras confirmadas na fonte | regra-alterada | Uma continuação sem seleção anterior falha antes de usar outra conta. |

## Claude
A [referência TypeScript](https://code.claude.com/docs/en/agent-sdk/typescript) permite apontar pathToClaudeCodeExecutable para a instalação oficial sem modificar o binário. Pelas [permissões](https://code.claude.com/docs/en/agent-sdk/permissions), AskUserQuestion chega a canUseTool em modo interativo compatível. Regras, modos e hooks podem decidir outras operações antes desse callback. A existência do callback não demonstra equivalência de decisões por operação, turno e sessão.

A [condição de autenticação](https://code.claude.com/docs/en/agent-sdk/overview) exige aprovação prévia da Anthropic para oferecer login ou limites Claude.ai em produto de terceiros. Não há comprovação dessa aprovação. Neste checkout require.resolve de @anthropic-ai/claude-agent-sdk retornou MODULE_NOT_FOUND. Get-Command claude e a consulta a ~/.local/bin/claude.exe não localizaram o executável. Não houve instalação, leitura de sessão ou envio para Codex em nome de Claude.

## OpenRouter
O [tutorial oficial](https://openrouter.ai/blog/tutorials/codex-cli-openrouter/) descreve um provedor próprio com base https://openrouter.ai/api/v1, wire_api responses e um único model completo. O [roteamento entre hosts](https://learn.openrouter.ai/courses/control-routing/model-fallbacks) pode preservar o modelo. A falta de provider.allow_fallbacks no corpo, citada no adendo anterior, não é por si só impedimento. A rota não pode usar listas de modelos, presets, auto ou substituir o slug. Metadados padrão do host também não demonstram troca de modelo.

desktop/ollama.cjs usa -c por processo. desktop/providers.cjs fixa modelProvider e model, desliga allowProviderModelFallback e verifica o retorno no início e na retomada. Esse host local dispensa credencial e desliga o shell. Um perfil global ou um arquivo do projeto não reproduz o isolamento requerido.

O cofre atual abre a chave dentro de desktop/openrouter.cjs para HTTP direto. Já o App Server recebe argumentos e ambiente em desktop/process.cjs. O [contrato de autenticação e filtros do Codex](https://developers.openai.com/codex/config-reference/) prevê env_key ou comando que imprime o token. O exemplo do tutorial usa uma variável. Em processo Node com ambiente exclusivamente sintético, cleanEnvironment de desktop/codex-profile.cjs manteve OPENROUTER_API_KEY. A medição termina no ambiente do host. Filtros de subprocessos existem, mas não foi comprovado isolamento em todos os caminhos de ferramentas e diagnóstico. Não se injetou segredo no processo, no perfil ou em ponte local.

## Evidência e retomada
- Testes locais com Node e dependências já instaladas via NODE_PATH. Em seis arquivos, 48 passaram na rodada conjunta. O caso de junção temporária de answer-help passou isolado após EPERM. O teste real do Ollama foi ignorado.
- test/claude-auxiliary.test.cjs e test/openrouter.test.cjs verificam a recusa antes de chamar outro executor. A desconectada com B disponível produziu zero chamadas após a preparação. O erro de modelo inválido ocorre antes de consultar o catálogo.
- test/ollama.test.cjs exercita Sessions.run e respostas em Sessions.dispatch com App Server simulado. Confere etapa, recusa de comando, aprovação de arquivo, pergunta, resposta, fim de etapa, interrupção, retomada e nova interrupção. A conta local e o modelo foram observados no driver de referência.
- Nenhuma chamada de tarefa alcançou Claude ou OpenRouter. Faltam provas na fronteira de cada provedor para identidade, modelo, login, cota, aprovações, resposta, retomada e cancelamento. As simulações de auxiliares não cobrem tarefa. Retomar Claude após autorização e disponibilidade oficial. Para OpenRouter, primeiro comprovar isolamento da credencial inclusive em shell e logs. Em ambos repetir o ciclo com transporte fictício, inclusive falha remota de A com B disponível e zero requisições alternativas, antes de considerar ativação.

## Regras sob vigilância
W001, W002, W003 (local · `_reversa_forward/006-executores-p2/regression-watch.md`)

## Fontes
Requisitos (local · `_reversa_forward/006-executores-p2/requirements.md`), impacto (local · `_reversa_forward/006-executores-p2/legacy-impact.md`) e execução (local · `_reversa_forward/006-executores-p2/progress.jsonl`).
