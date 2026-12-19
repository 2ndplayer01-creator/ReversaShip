# 010-comparativo · Comparativo das conexões de IA · 2026-12-18 · legado

## Vigência
Vigente desde 2026-12-18.

## Resumo da entrega
As 13 ações até a T013 estão fechadas. A [matriz da candidata 0.2.3](../adendo-0.2.3.md) distingue os contratos locais das provas com serviço real. As seções datadas preservam a ordem dos ensaios. Para Google, a [T013](#t013-modelo-exato-no-antigravity) substitui a T012 e as condições antigas sobre conta pessoal, plano e cobrança.

## Impacto por artefato da extração
| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | regra-alterada | A comparação distingue contratos exercitados localmente das garantias que dependem do cliente ou da conta real. |
| [Domínio](../domain.md#regras-confirmadas-na-fonte) | R06 | regra-nova | A seleção de outra conta durante uma tarefa não substitui a identidade da conversa original. |

## Comparação por conexão

| Conexão | Conta e modelo | Etapas e aprovações | Retomada e cancelamento | Auxiliares |
|---|---|---|---|---|
| OpenAI · Codex, referência | Perfil ChatGPT isolado, catálogo do App Server, níveis e velocidades quando anunciados | Eventos do executor, ferramentas dinâmicas e revisão configurada | O app persiste a conversa e o perfil, retoma por thread/resume e interrompe o turno identificado | Podem acompanhar o projeto ou usar preferências próprias |
| [Google · Antigravity](p2-antigravity.md) | A CLI oficial gerencia login, conta e cota. O ACP deve confirmar o ID exato do modelo antes do envio e na retomada | Planos e operações aparecem como mensagens. Permissão pontual de leitura, busca ou edição. Sem comandos | Exige session/load para reabrir a conversa. Falha de retomada não cria outra sessão. Divergência de modelo durante o turno provoca pedido de cancelamento e descarte da resposta | Indisponíveis durante trabalho Antigravity |
| [Claude](007-claude-api.md) | Chave própria da API, ID do catálogo da conta e confirmação na resposta. Perfil anterior exige nova escolha | Etapas do Reversa, arquivos com aprovação de escrita e verificador nativo, atualização quando cadastrada | A sessão local reapresenta o histórico cifrado à API Messages. Cancelamento pelo sinal do turno | Duas escolhas independentes ou herança, sem ferramentas |
| [OpenRouter](008-openrouter.md) | Chave própria, ID concreto, ferramentas e saída estruturada. Sem lista de alternativas | Mesmo controle local de Claude | Mesmo vínculo de histórico, com Chat Completions e sinal de cancelamento | Catálogo com saída estruturada, sem ferramentas |
| [Ollama](009-ollama.md) | Modelo local com tag, capacidades verificadas. Tarefas exigem ferramentas e contexto declarado de 64K | App Server configurado para o serviço local, decisão da pessoa, shell desabilitado | Confere provedor, modelo e conversa na retomada. Interrompe o turno identificado | Somente Ollama em trabalho local. Verifica o modelo na resposta |

## Onde os fluxos diferem

O Codex é a referência de trabalho. Claude e OpenRouter nunca usam o Codex como transporte da tarefa. Usam os mesmos eventos do aplicativo, perguntas, respostas, recibos, pausa e retomada. Não oferecem terminal nem anexos de imagem. O host processa uma chamada de ferramenta por resposta e limita cada turno a 100 envios. Operações que exijam recursos ausentes devem parar na etapa correspondente. A sessão das APIs é local, sem garantia de retenção ou de estorno pelo provedor. O histórico enviado novamente pode aumentar o consumo. Uma preferência auxiliar explícita pode usar outra conta apenas para a consulta auxiliar, respeitadas as restrições da tabela.

O registro de envio e a entrada cifrada são gravados juntos. Antes de uma ferramenta, a sessão registra a operação como não confirmada. Um cancelamento encerra uma aprovação pendente e aguarda o término da escrita que já começou. A conversa é vinculada a pasta, projeto, tarefa, conta, provedor e modelo. O registro normal de Trabalho ainda contém perguntas, respostas e a documentação exibida. A proteção da chave não torna privados os documentos apresentados na tela.

## Ensaios reproduzíveis

No Windows com Node 24, as dependências já disponíveis foram resolvidas em memória por NODE_PATH. Não houve alteração da instalação. Na raiz, com as dependências disponíveis, use PowerShell e mantenha RS_OLLAMA_SMOKE desativada.

```powershell
$env:RS_OLLAMA_SMOKE=''
node --test --test-concurrency=1 --test-skip-pattern="recuperacao somente remove" test/account-login.test.cjs test/anthropic.test.cjs test/antigravity.test.cjs test/bronze.test.cjs test/executor.test.cjs test/gold.test.cjs test/interpreter.test.cjs test/medallion.test.cjs test/native-interactions.test.cjs test/ollama.test.cjs test/openrouter.test.cjs test/progress.test.cjs test/requests.test.cjs test/resume.test.cjs test/reversa-guidance.test.cjs test/session-recovery.test.cjs test/silver.test.cjs test/work-manager.test.cjs test/answer-help.test.cjs
node --test --test-name-pattern="recuperacao somente remove" test/answer-help.test.cjs
node --test --test-concurrency=1 --test-name-pattern="usa a alternativa de arquivos|envia o turno pelo ChatGPT|persiste histórico|uma disputa temporária|falha persistente|erro de espaço em disco|encerra a aprovação órfã|permite reenviar uma aprovação|reabre a conexão e preserva a resposta|retoma a entrada original" test/contracts.test.cjs
```

- A primeira bateria passou em 162 casos. O ensaio com Ollama real ficou desativado. A verificação de versão do Codex emitiu avisos de permissão nos diretórios temporários e passou.
- A criação de uma junção temporária do teste de recuperação recebeu EPERM na sandbox. O caso passou em repetição isolada autorizada. Outros dez contratos passaram, totalizando 173 aprovações. Os 46 arquivos de teste estão classificados uma única vez. Esta rodada não executou toda a suíte Medallion.
- O ensaio Claude verificou o cartão e o canal IPC simulados, cofre indisponível, cifra trocada, erros de credencial, cota e modelo, ausência de substituição de A por B, tentativa de shell, recusa, autorização, gravação com política nativa, reabertura do arquivo de estado, cancelamento e falha de persistência. A chave sintética não apareceu no estado público, arquivo de estado, argumentos, ambiente do processo filho, registros capturados ou corpo enviado às ferramentas.
- O transporte e o cofre foram simulados. Não há comprovação de criptografia pelo sistema operacional real nem de compatibilidade de um modelo específico em produção. Electron e playwright-core não estavam disponíveis para o teste gráfico. Nenhum login, geração real, instalação ou publicação fez parte desta rodada.
- GitHub, SSH e MCP não são executores de IA. Não houve envio, alteração dos procedimentos de servidor, mudança no motor ou modificação de MCP nesta fila.

A base de comparação usa os contratos do [Codex App Server](https://developers.openai.com/codex/app-server/), do [ACP](https://agentclientprotocol.com/protocol/session-setup) e as referências de API nos adendos de cada conexão.

## Regras sob vigilância
W001 (local · `_reversa_forward/010-comparativo/regression-watch.md`)

## Fontes
Requisitos (local · `_reversa_forward/010-comparativo/requirements.md`), impacto (local · `_reversa_forward/010-comparativo/legacy-impact.md`), ações (local · `_reversa_forward/010-comparativo/actions.md`) e execução (local · `_reversa_forward/010-comparativo/progress.jsonl`).

## Atualização 2026-12-18

### Homologação das conexões e da tarefa de agenda

**Paridade bloqueada. Sem release, publicação ou instalação.** O resultado abaixo complementa os 173 testes históricos. A prova foi em série, com a janela do checkout e projetos sintéticos. O Codex com ChatGPT permanece a referência da tabela inicial. Nenhuma conversa paga nem sessão ChatGPT de referência foi iniciada.

| Executor | Evidência desta rodada | Limite observado |
|---|---|---|
| Claude API | Janela, preload, IPC, cofre do Windows, aprovações, gravações e retomada reais. Catálogo, cota e Messages simulados. | A tarefa não recebeu ferramenta de testes. Sem prova de geração na Anthropic. |
| OpenRouter | Mesma sequência, com API de chave, catálogo e Chat Completions simulados. O modelo sem ferramentas só apareceu nas auxiliares. Todos os corpos de chat tinham `allow_fallbacks: false`. | Mesma limitação para testar. Sem prova de roteamento do serviço externo. |
| Ollama | Cliente, servidor, modelo local, seletor, pergunta, resposta, interrupção e retomada reais. | O modelo voltou a perguntar sobre os arquivos. Nenhuma chamada de ferramenta registrada. Código e teste inalterados. |
| Google Antigravity | Preflight real com o cliente instalado. O ambiente do processo excluiu a variável de chave. | O app parou na identificação da CLI, antes de autenticação, catálogo ou geração. |
| Codex | Contrato de referência preservado. App Server 0.177.4 usado apenas como cliente de Ollama no ensaio real. | Sem nova medição de paridade com ChatGPT. |

### Método e evidência local

- Windows x64, Node 24.18.0, ReversaShip 0.2.2, branch `work/reversaship-next`, base `12bc92a10a50d29946cd6172a18a9f904394a665` com as alterações locais. Sem outro checkout. Cópia temporária de 112 arquivos de app e desktop, sem ambientes de produção, e manifesto iguais byte a byte à origem por SHA-256. Conferência repetida após a prova. Sem editar fontes, motor, MCP ou política de aprovação.
- Cerca de 46,99 GiB livres antes dos downloads. Electron 45.6.2, ZIP Windows x64 conferido com SHASUMS256.txt oficial. Playwright Core 1.63.0 e mais 13 pacotes conferidos por SHA-512 com o lockfile. Inicializador descartável carregou o main original com o transporte de API substituído antes da criação dos clientes. Os endereços de API foram tratados em memória, com chaves fictícias e sem solicitações aos provedores. A sessão Ollama usou loopback. Nenhuma VM.
- Janela visível com sandbox e isolamento de contexto ativos, integração Node no renderer desligada. `REVERSASHIP_DATA_FOLDER` e `REVERSASHIP_PROJECTS_FOLDER` separados por cenário, `userData` e `sessionData` conferidos. Perfis finais de 9,3 a 13,9 MB. A agenda tinha documentação sintética completa e repositório próprio sem remoto. O próprio app inicializou a política padrão ao abrir a pasta nova, como no P0. A política ficou igual até o fim. Não houve mudança manual de autorização.
- Foram descartadas tentativas de preparação com manifesto ausente, falha no observador de subprocessos e sincronização dos controles. Uma pasta inicial sem Git próprio mostrou o remoto do repositório pai no diálogo. A prova válida conferiu raiz Git e ausência de remoto antes de abrir cada agenda. Sem envio ou tarefa no projeto pai.
- Evidência local no padrão do P0 em `.reversa/010-janela/recibos.json` e 28 PNG nas subpastas Claude, OpenRouter e Ollama. SHA-256 do JSON `4c33255d955bdbecde3e2f8ffc9a6aa278b3d25cfb878794e0c0243ec0f4f71f`. O arquivo reúne hashes das capturas e dos artefatos, eventos com horários, seleções, verificações e recibos de teste. As capturas e o adendo ficam locais, ignorados pelo Git.

### Contas, isolamento e retomada

Em **Contas conectadas**, o seletor mostrou OpenAI, OpenRouter e uma opção Claude. A tela de Claude pediu a chave da API da Anthropic, exibiu o aviso de cota e cobrança separado da assinatura e, diante de HTTP 402 simulado, mostrou a insuficiência de cota junto aos controles do cadastro, com senha já limpa. O OpenRouter mostrou saldo insuficiente. Ver `Claude/cota.png` e `OpenRouter/cota.png`. O registro fictício de login anterior ficou oculto na interface e no retorno público de boot. Ele permaneceu no armazenamento privado. A prova cobre a ausência visual e pública, sem demonstrar exclusão física do perfil anterior ou aviso permanente em cada linha já vinculada.

Cada provedor recebeu duas contas com catálogos distintos. A iniciou a tarefa. B produziu a sugestão de resposta e A interpretou a pergunta sobre 17h. Ambas as consultas foram observadas sem ferramentas. Os três seletores conservaram as escolhas após sair e reabrir. Em cada sessão houve 12 requisições simuladas de tarefa, todas com a chave e o modelo de A, mais duas auxiliares. A troca posterior do padrão para B, seguida de novo processo Electron, manteve a tarefa `rs-1`, a conversa, a decisão e o modelo de A. Depois de desconectar A, tentar retomar na tela gerou aviso de conta indisponível, sem nova requisição ou nova sessão. Ver `aux.png`, `decision.png`, `paused.png`, `resume.png` e `disconnected.png` em cada pasta.

O safeStorage assíncrono do Windows estava disponível. Em cada provedor, o cofre nativo abriu 25 registros do histórico para o vínculo original. Alterar somente a conta na identidade de leitura para B causou recusa. A desconexão retirou o segredo de A. Nenhum dos seis marcadores fictícios apareceu no retorno público, nos corpos JSON, nos arquivos finais dos perfis, na saída capturada, no console do renderer ou nos argumentos e ambiente dos 18 subprocessos Node observados por cenário de API, incluindo duas execuções do verificador de escrita. Os cabeçalhos do transporte simulado receberam a chave esperada. A inspeção não cobre toda a memória do sistema ou logs externos.

### Tarefa e teste de regressão

Na agenda inicial, o módulo aceitava inteiros de 8 a 16. A decisão foi **incluir 17h** e rejeitar 18h e 16,5. Em Claude e OpenRouter, os cliques seguiram **Criar uma função**, **Ciclo completo**, **Assistido**. Os retornos roteirizados exercitaram a sessão de `reversa-forward` e os controles reais. Não demonstram a capacidade de um modelo de executar autonomamente todas as etapas da skill.

1. A sugestão foi aceita e enviada. A pessoa de teste escolheu “entra” na pergunta interpretada. A aprovação única gravou o teste em `.reversaship/test.cjs`. A interrupção durante a aprovação seguinte fechou a pergunta, preservou o teste e deixou `reservas.cjs` no limite de 16h.
2. O laboratório registrou a revisão apenas no Git da agenda e chamou a função existente `desktop/delivery.cjs → testEnvironment(project, 'node')`. O teste original passou e o novo falhou em “limite de 17h”. Após reabrir e retomar, o transporte pediu a releitura dos dois arquivos antes de solicitar nova aprovação pontual. O módulo passou a aceitar 17h. O laboratório registrou a segunda revisão e o mesmo executor validou os dois testes, sem falha, salto ou pendência.
3. O executor Node só roda sobre revisão limpa e vincula o recibo ao commit. A chamada foi feita pelo laboratório, fora do turno. A sessão ficou pausada na validação. Não houve comando inventado, nova permissão ou simulação de sucesso do teste na janela.

| Agenda | Revisão com falha | Revisão aprovada | SHA-256 do TAP aprovado |
|---|---|---|---|
| Claude | `20df7fefc347` | `d5d0b24039be` | `3272b7cb9aaccda7561af90f6380f07c6a9306b5e93836945da7ff7644134172` |
| OpenRouter | `525713e4a4e0` | `316df3d9b828` | `d06d9c61a5f8db4002a73d624feabc3c336f0b178d4332edcb6fcf6198d9605b` |

Os identificadores acima pertenciam exclusivamente aos repositórios temporários. Em `desktop/api-session.cjs`, os turnos anunciaram somente `reversaship_etapa` e `reversaship_arquivos`. O hook em `desktop/projects.cjs` avalia a permissão da escrita. A ação de ambiente em `desktop/main.cjs` usa Compose, sem receita atual ou antiga nas agendas. A rota Node de atualização depende de um procedimento cadastrado. Nenhuma atualização foi solicitada. A tarefa precisaria de uma rota autorizada de validação com recibo para a revisão editada. A ampliação ficou fora do escopo. Imagens não eram necessárias neste cenário e continuam sem paridade nas APIs.

### Ollama real e Google

Ollama 0.40.24 portátil, ZIP SHA-256 `facd06d85ff7375a14e8f32a0b32295357a8325500090b7768ab3d3b05dbda7d`. Os sete componentes de `qwen3.5:0.8b` conferiram com o manifesto oficial. O servidor de teste registrou nuvem desligada. O modelo declarou completion, tools, vision e thinking, contexto de 262.144 e alocação efetiva de 65.536 em CPU, verificada em `/api/ps`. O chat estruturado real do adaptador retornou `LOCAL_OK`. A escolha do modelo persistiu após reabrir.

Na janela, **Pedido personalizado** recebeu a mesma regra e os mesmos arquivos, com o formato da primeira pergunta indicado no pedido. Essa diferença limita a comparação com o ciclo assistido. O modelo perguntou sobre 17h, recebeu a decisão, foi interrompido e retomou o mesmo identificador. O registro do App Server confirmou `reversaship-local`, um turno abortado e nenhuma chamada de ferramenta. Depois de reabrir e esclarecer os caminhos duas vezes, o modelo ainda pediu leitura dos arquivos. Não houve edição ou teste dessa agenda. O suporte declarado a ferramentas e o contexto atenderam ao seletor. O bloqueio observado ocorreu antes da validação e não pode ser atribuído apenas à ausência de shell. Ver `Ollama/first.png`, `interrupted.png`, `resumed.png` e `clarified.png`. Os perfis, executáveis, repositórios de teste e arquivos de modelo foram removidos. O modelo foi descarregado e somente o serviço criado pelo laboratório foi encerrado. Porta 11434 livre ao final.

Google com `agy` 1.5.20. O preflight de `desktop/antigravity-cli.cjs` passou ao processo um ambiente sem `GEMINI_API_KEY`, inclusive com uma sentinela fictícia na entrada. `agy acp --help` devolveu stdout vazio e 2.258 caracteres em stderr, incluindo `--login` e `--sandbox`. O adaptador verifica stdout e recusou o cliente. A ajuda instalada não anunciou `login --status`. O arquivo de preferências esperado não foi encontrado. Não houve sessão de modelo, uso de chave ou geração paga. Login, tipo de plano e bloqueio efetivo de créditos em execução permanecem sem comprovação. Não se conclui que falte login.

### Retomada da homologação

- Preservar o bloqueio de release. Para as APIs, verificar em escopo próprio a disponibilidade de validação controlada dentro do turno. Exigir o resultado ligado à revisão, sem liberar terminal ou contornar aprovações. Para Ollama, exigir chamadas reais de leitura e gravação e a regressão da mesma agenda antes de afirmar paridade.
- Para Google, conferir primeiro a compatibilidade da CLI e do preflight. Somente se um cliente compatível indicar falta de sessão, Eric deve executar `agy acp --login` pessoalmente, manter **Use AI Credits** desligado em `/config`, confirmar a conta pessoal e recarregar os modelos. Nenhuma senha deve ser enviada ao chat.
- A referência documental continua em `_reversa_sdd`, nível completo. A inspeção inicial reconheceu 74 Markdown e cinco módulos. O estado de descoberta conserva as cinco fases pendentes. A fila 007 a 010 encerrou em sync, a feature ativa 010 permanece em done e a 002 continua pausada. Nenhuma resposta, decisão ou etapa foi promovida por esta prova.

## Atualização 2026-12-18

### Reteste dos bloqueios da 010

**Homologação parcial. Release bloqueada.** Este reteste atualiza os limites descritos na rodada anterior. A feature de legado tem cinco ações iniciais e quatro de reteste. Concluir a investigação de uma frente não certifica o provedor ou o sistema operacional.

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Google | regra-alterada | A ajuda ACP pode vir nos dois canais. O status de sessão continua obrigatório. |
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Sessões de API | regra-alterada | A tarefa solicita o teste Node da revisão aprovada, sem parâmetros. |
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Ollama | regra-alterada | As ferramentas podem responder antes da validação local do objeto final. |
| [Domínio](../domain.md#regras-confirmadas-na-fonte) | R05, R06, R09 e R10 | regra-nova | As regressões cobrem o vínculo entre aprovação, turno, revisão e recibo. Preservam a separação entre testar e entregar. |

### Base e evidência

Windows x64, ReversaShip 0.2.2, Node 24.18.0, Electron 45.6.2, Playwright Core 1.63.0. Base Git `12bc92a10a50d29946cd6172a18a9f904394a665` com mudanças locais prévias. O HEAD sozinho não identifica a prova. O mapa de hashes de 113 arquivos (app, desktop sem ambientes de produção e package.json) confere com os arquivos usados pela janela final. SHA-256 do JSON compacto desse mapa em ordem de registro `83f7d282fd117ef661782aea8001ab7906241cf1f4e7989ce1065f45c55dee4f`.

Evidência local em `.reversa/010-janela/reteste/final/`. Use a subpasta final para comparar sistemas. O nível superior conserva uma rodada anterior à mudança de Ollama.

- `windows.json` reúne o mapa, agenda, decisões, requisições sintéticas, processos, resumo TAP, hashes e capturas. SHA-256 `fa5191dae9e6f521232a3c89c9d77f3aede09ac4ed8094ac450ec7cc39eb2b41`.
- `preflight.json` contém contagens e códigos. `ollama/recibos.json` contém os controles, metadados de tráfego local, chamadas e validação da agenda. SHA-256 deste último `9d6d0ed9eab22b8a9022d6cb494ca0d3371c0d748476e60ce294b854cb6c66ea`.
- `final-tests.txt` registra 242 resultados em 26 arquivos, 240 passaram, zero falhas. Foram pulados o caso exclusivo de Linux e o teste real de Ollama. Este último passou separadamente com RS_OLLAMA_SMOKE=qwen3.5:4b. Cinco falhas preliminares de criação de links no sandbox passaram na repetição autorizada. É uma seleção da suíte.
- Cerca de 56 GiB disponíveis no início. Electron conferido com SHASUMS256, Playwright com o lockfile. Dependências locais lidas sem alterar a instalação. Sem Compose nesta raiz ou nas agendas. Sem publicação, implantação, alteração de motor ou MCP. Projetos Git de teste independentes e sem remoto. As tentativas de preparação com biblioteca ausente ou erro no observador foram descartadas. O observador final só acompanhou os processos. O observador local de tráfego encerrou com erro de cabeçalhos HTTP durante a limpeza, após o teste real. Conferidos o fim dos processos do Ollama, portas 11434 e 11435 livres e remoção da pasta temporária com modelos, perfis e chaves fictícias.

### Antigravity

O agy oficial 1.5.20 retornou 0 para `acp --help`, stdout com zero caracteres e stderr com 2.258 na chamada do adaptador. O texto anunciava --login, --sandbox e --disable-telemetry. Antes a descoberta terminava aqui. Depois, a descoberta reconheceu as declarações em stderr e avançou até `login --status`. O processo retornou **2**, stdout vazio e 152 caracteres em stderr. A ajuda de login não anunciou --status. A [referência do Google](https://antigravity.google/docs/cli/reference/) distingue 0 e 1. Não há confirmação de falta de login, plano ou consumo. Manter o cliente bloqueado. Não atualizar a instalação por conta própria.

O ambiente da CLI excluiu GEMINI_API_KEY mesmo com sentinela na origem. Sem abertura de sessão ACP, inferência, gravação de ajustes ou habilitação de créditos. A regressão cobre stdout, stderr, ajuda dividida, declarações ausentes ou parecidas, processo inexistente, saída de erro com ajuda válida, timeout e erro de status. Só se um cliente compatível informar falta de sessão, Eric pode executar pessoalmente [agy acp --login](https://antigravity.google/docs/cli/acp/) com conta pessoal, conferir Use AI Credits desligado em /config e recarregar os modelos. Não enviar códigos ou credenciais ao chat.

### Claude e OpenRouter na janela

No Pedido personalizado, uma agenda documentada sintética contém `reservas.cjs` e `.reversaship/test.cjs`. O módulo aceita inteiros de 8 a 16. O teste versionado exige 17 inclusive, preserva 8 e 16 e recusa 7, 18 e 16,5. Electron abriu com sandbox, isolamento de contexto e sem Node no renderer. O app aplicou a política padrão ao abrir a agenda. As contas foram preparadas pelo cadastro dos adaptadores, com chaves fictícias e catálogos distintos. As respostas de API foram roteirizadas em memória. Não há validação de contas comerciais nem de geração pelos provedores.

| Provedor e modelo exato de A | Revisão com falha | Revisão aprovada | SHA-256 do TAP aprovado |
|---|---|---|---|
| Claude, claude-test | 349636c61aa3 | a008f7b6ae7a | 69f47e1eb76fba850f2aee7fd195ac74431075fd9cab144e76939395c2a9e3cd |
| OpenRouter, lab/reservas | b91834b1a5b8 | ddf6412f593d | d78efb545514453025e8e1a3806af230e13feb88a93795b336e872a2ddba87d5 |

Em ambos os casos, a tarefa pediu `reversaship_teste` com objeto vazio. O operador aprovou uma vez na janela. O processo Node retornou 1, um caso passou e o limite de 17h falhou. A tarefa recebeu a falha vinculada à revisão, pediu a escrita, obteve aprovação separada e pausou. Após fechar e reabrir, o erro HTTP 429 simulado bloqueou a tarefa. O laboratório registrou a edição só no Git da agenda. Na retomada seguinte a tarefa releu o arquivo, solicitou outra aprovação única e recebeu o recibo da nova revisão. Código 0, dois casos aprovados, nenhum pulado, cancelado ou pendente. O hash recebido pela tarefa coincide com o observado no processo. Nenhum teste das APIs foi disparado pelo laboratório. Capturas red, edit, paused, error, green e second em cada subpasta.

Cada sessão teve nove requisições de tarefa, sempre na conta A e no modelo selecionado, sem fallback. O cofre nativo do Windows abriu o histórico da mesma sessão rs-1 nas duas retomadas e recusou o vínculo alterado para B. As sentinelas não apareceram na varredura dos 78 arquivos finais de cada perfil em UTF-8 e UTF-16LE nem nos argumentos e ambientes observados dos processos filhos.

O host usa a aprovação existente de comando uma vez. A ferramenta não recebe caminho, comando, argumentos ou método. O executor continua sendo `testEnvironment(project, 'node')` com `node --test --test-reporter=tap .reversaship/test.cjs`. Exige documentação, conta e turno ativos, raiz Git própria, árvore limpa e teste regular versionado conferido contra o commit. A revisão volta a ser conferida após a decisão e antes de aceitar o resultado. Recusa, interrupção ou divergência não geram aprovação. Somente o recibo ou o diagnóstico resumido volta ao modelo. O teste executa código do projeto e suas dependências. Confira a revisão exibida antes de aprovar. A ferramenta não registra o commit, não inicia atualização e não concede terminal.

### Diagnóstico do Ollama

Ollama portátil 0.40.24 em loopback com nuvem desativada. Seis componentes verificados pelo manifesto oficial do [qwen3.5:4b](https://ollama.com/library/qwen3.5:4b). /api/show declarou completion, vision, tools e thinking com contexto de 262.144. /api/ps confirmou 65.536 alocados. O observador do loopback comparou os nomes de ferramentas enviados e as chamadas de resposta com o RPC do App Server, sem executar ferramentas por conta própria.

1. Antes do ajuste, as duas ferramentas do ReversaShip chegaram a /v1/responses junto com json_schema. O serviço respondeu com mensagem e zero chamadas. O modelo anunciou intenção de ler, sem edição.
2. Controle de diagnóstico separado da prova de edição, mesmo modelo, temperatura zero e mesmo pedido de leitura. Alternando o esquema em quatro consultas, as duas com esquema deram mensagem e as duas sem ele deram function_call para leitura de reservas.cjs. Não há evidência de chamadas de arquivo perdidas entre serviço e host. A hipótese de modelo pequeno como causa única é insuficiente.
3. O adaptador local permite as chamadas intermediárias e valida o mesmo esquema no objeto final antes da normalização. Rejeita texto solto, campo ausente, tipo errado, chave extra e kind desconhecido. O Codex de referência e as consultas auxiliares conservam o esquema no transporte. Não há reenvio automático. Duas tentativas intermediárias foram recusadas por formato final. Uma regravou o teste tirando a quebra de linha final. A outra alterou só o módulo e passou na regressão externa, mas o turno falhou.
4. Na última janela, o esquema foi incluído explicitamente nas instruções finais e o pedido reforçou a leitura exclusiva do teste e a pausa para validação. O resultado não isola o efeito de cada mudança de instrução. Cinco chamadas de arquivo na resposta do serviço, cinco no RPC e cinco retornos com sucesso. Leu a política, o módulo e o teste, gravou o módulo e o releu. O serviço também emitiu update_goal e request_user_input, sem evidência de execução no host como ferramentas de arquivos. A janela aceitou a resposta estruturada de pausa. Esta prova não certifica o cumprimento de todas as etapas das skills.
5. O teste ficou byte a byte intacto. O laboratório revisou a mudança isolada de 16 para 17 e registrou a revisão local d0f20fc0e3b8. O executor oficial passou **fora do turno Ollama**. SHA-256 do TAP `a8ec75c08019796da17379e35704aec97bfe8ab351bdc1e737a4e0d76e882cfb`. A validação interna de Claude e OpenRouter não foi estendida ao Ollama.

### Retomada e Linux

Sem ambiente Linux independente acessível nesta sessão. Nenhum ensaio em VM ou clone no PC do Eric. Os testes de recusa de basic_text e backend desconhecido são simulados. Continuam pendentes a comprovação de cofre nativo compatível ou falha segura em Linux real, a matriz completa na interface e a abertura efetiva do AppImage 0.2.2 da mesma fonte. Em ambiente autorizado, conferir os hashes do mapa final antes de rodar, usar perfis novos e chaves fictícias, repetir as agendas, validar o backend e abrir o pacote para conferir a janela e a versão. Gerar ou extrair o AppImage isoladamente não conclui a prova. Não transportar perfis ou credenciais nem publicar uma branch.

A 010 permanece a feature ativa, a 002 continua pausada. A extração completa segue em _reversa_sdd. O estado de descoberta inicial permanece preservado. Ver W001 (local · `_reversa_forward/010-comparativo/regression-watch.md`), requisitos (local · `_reversa_forward/010-comparativo/requirements.md`), ações (local · `_reversa_forward/010-comparativo/actions.md`), impacto (local · `_reversa_forward/010-comparativo/legacy-impact.md`) e registro de execução (local · `_reversa_forward/010-comparativo/progress.jsonl`).

## Atualização 2026-12-18

### Homologação parcial Windows · T011 em andamento

Dez ações concluídas e uma em andamento. A consulta de autenticação do Google foi concluída. **A cota do Google e a homologação Linux permanecem pendentes.** Eric autorizou a inclusão estrita do Ollama local no mesmo controle do teste registrado. Essa autorização de desenvolvimento não substitui a aprovação individual da execução.

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | delta-de-contrato-externo | A partir da CLI 1.5.28 a consulta de login distingue a autenticação da incompatibilidade da 1.5.20. |

### Continuidade Windows da 010 em 2026-12-18

O [changelog da CLI](https://antigravity.google/docs/changelog/?tab=cli) registra a introdução de `agy login` na 1.5.28. O código 2 da versão instalada 1.5.20 indicava incompatibilidade do subcomando. A [referência oficial](https://antigravity.google/docs/cli/reference/) define 0 como sessão autenticada e 1 como ausência de login. O executável oficial isolado 1.6.1, com assinatura válida e SHA-512 conferido contra o manifesto, retornou **0**. A única invocação nesta rodada foi `agy login --status`, por caminho absoluto, com saída descartada, sem GEMINI_API_KEY, inferência ou ativação de créditos. O teste não verifica plano, saldo, permissões de inferência ou suporte ACP da 1.6.1. O PATH, o perfil selecionado e a instalação foram preservados. Registro da consulta (local · `.reversa/010-janela/continuidade/google.json`).

A janela Electron 45.6.2 abriu a fonte local 0.2.2, com perfil temporário, sem dados de conta reais e com os 113 arquivos do mapa de revisão (local · `.reversa/010-janela/reteste/final/windows.json`) inalterados. O ensaio usou a Agenda fictícia, a conta `ollama-local` e o modelo selecionado `qwen3.5:4b`, sem fallback. Ollama 0.40.24 portátil, seis componentes conferidos pelo manifesto, serviço em loopback e nuvem desligada. O modelo declarou ferramentas e contexto de 262.144. A consulta local confirmou 65.536 tokens alocados.

1. Nas 17 solicitações observadas em `/v1/responses`, somente o modelo selecionado recebeu a tarefa. As 11 chamadas de arquivo retornadas pelo modelo chegaram ao aplicativo. A primeira listagem por caminho absoluto foi recusada. As dez seguintes tiveram sucesso, inclusive a nova listagem por caminho relativo e a leitura da política. A única escrita foi em `reservas.cjs`. O limite superior passou de 16 para 17, mantendo o intervalo de horas inteiras. O modelo removeu a quebra de linha final e releu o arquivo.
2. Na pausa, o laboratório revisou o diff, conferiu que o teste continuava idêntico e registrou apenas essa edição no Git da Agenda descartável sem remoto. A revisão local passou de `288700475e28` para `295a8f72c502`. O SHA-256 do teste permaneceu `ab8a04d24dd7c89d028e3464340595b06f516e1483d6906ebbca7703a4d389d5`. O laboratório não disparou o teste.
3. Na mesma janela e sessão, com a árvore limpa, a orientação de retomada solicitou exclusivamente o verificador registrado. A interface aceitou dois objetos JSON estritos com `kind`, `title` e `text`, ambos com `kind=paused`. O segundo informou a falta de `reversaship_teste`. Nenhuma aprovação de execução, processo Node de teste ou recibo. Não houve encerramento `completed`. Observações do serviço e do aplicativo (local · `.reversa/010-janela/continuidade/ollama1.json`), edição (local · `.reversa/010-janela/continuidade/janela1-edit.png`) e retomada (local · `.reversa/010-janela/continuidade/janela1-end.png`).
4. O adaptador ofereceu ao App Server apenas as ferramentas de etapas e arquivos do ReversaShip. O verificador já estava ausente no catálogo enviado ao modelo. Em ensaio separado, com turno ativo, conta e modelo correspondentes, revisão pela pessoa e documentação completa, o controle recusou o provedor (local · `.reversa/010-janela/continuidade/antes.json`). Em `desktop/sessions.cjs`, `testGuard` exige `usesApi`, definido somente para Claude e OpenRouter. Alterar apenas o adaptador não permite concluir a T011. O código e o limite de autorização foram preservados. Na retomada autorizada, incluir apenas Ollama local selecionado nesse ponto antes de expor a ferramenta sem parâmetros. Preservar o executor registrado, a revisão Git limpa, conferências de identidade, documentação e turno, aprovação única e validação do resultado final.

A homologação Linux x64 será conduzida separadamente por Eric. Há um ambiente gerenciado, sem FUSE e sem sessão gráfica funcional. Permanecem pendentes a matriz na mesma fonte, a prova do cofre nativo ou da recusa segura sem backend e a abertura real do AppImage. Nenhuma execução Linux foi atribuída a geração ou extração de pacote. A 010 permanece ativa e a 002 pausada. W001 (local · `_reversa_forward/010-comparativo/regression-watch.md`) permanece vigente.

Fontes adicionais da 010 em ações (local · `_reversa_forward/010-comparativo/actions.md`), impacto (local · `_reversa_forward/010-comparativo/legacy-impact.md`) e registro de execução (local · `_reversa_forward/010-comparativo/progress.jsonl`).

## Atualização 2026-12-18

### T011 concluída em Windows · homologação 010 ainda parcial

As 11 ações do comparativo foram executadas. Esta atualização substitui o estado de T011 em andamento registrado acima. **Cota do Google e Linux x64 continuam pendentes.** Não houve publicação nem mudança de versão, instalação, MCP ou motor Reversa.

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | regra-alterada | O adaptador Ollama usa o mesmo teste registrado de Claude e OpenRouter, com autorização individual e validação de revisão. |
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | regra-nova | A regressão local verifica o vínculo com o turno, a recusa, a alteração da revisão e o uso único da decisão. |

A ferramenta `reversaship_teste` aceita apenas um objeto vazio. A aprovação mostra a pasta, o commit e o comando fixo `node --test --test-reporter=tap .reversaship/test.cjs`. O controle requer documentação válida, conta reservada `ollama-local`, modelo selecionado e disponível localmente com ferramentas, sessão e turno ativos, revisão pela pessoa, raiz Git do projeto, árvore limpa e teste versionado. Uma troca de conta, modelo, turno ou revisão invalida a decisão. A execução depende da pessoa a cada pedido e não registra a edição em Git. O adaptador envia apenas o recibo ou uma falha resumida. Nenhum terminal, argumento, método ou caminho configurável foi acrescentado.

**Prova pela interface.** Na Agenda fictícia em Windows x64, ReversaShip 0.2.2, Electron 45.6.2, Ollama 0.40.24 e `qwen3.5:4b` com 65.536 tokens alocados e nuvem desativada. As 14 requisições usaram o modelo selecionado, sem substituição. A prova usou conta local identificada pelo ID, conforme o seletor do projeto. O perfil era temporário e a janela usou o código do checkout com dependências resolvidas por um carregador temporário.

1. A tarefa leu o módulo, a política e o teste. Houve consultas a caminhos inexistentes, sem gravação neles. A única escrita foi em `reservas.cjs`. Aumentou o limite de 16 para 17, preservou o limite inferior de 8 e a exigência de inteiro e retirou a quebra de linha final. O teste permaneceu byte a byte idêntico. A primeira resposta foi um objeto JSON estrito com `kind=paused`. Pausa da edição (local · `.reversa/010-janela/continuidade/janela5-edit.png`).
2. O laboratório revisou o diff e registrou a alteração apenas no repositório descartável sem remoto, de `ab566618aaa7` para `f5ef5156744c`. Na retomada da mesma janela e sessão, o modelo solicitou `reversaship_teste` uma vez, sem argumentos. A chamada observada em loopback chegou ao App Server. A automação de interface representou a pessoa, conferiu o teste, o commit, a árvore limpa e o comando e escolheu Aprovar esta vez (local · `.reversa/010-janela/continuidade/janela5-approval.png`) no pedido da janela (local · `.reversa/010-janela/continuidade/janela5-request.png`). O laboratório não disparou o verificador diretamente.
3. Um processo Node, saída 0, dois casos aprovados, nenhum caso falho, cancelado, pulado ou pendente. O commit do recibo corresponde ao aprovado e o SHA-256 do TAP corresponde ao observado no processo, `7b7dc69802ad4481d9026ee91694986ec4460366e15bde0ea8777d532dfbedcb`. A janela aceitou o objeto JSON estrito com `kind=completed`, `title` e `text`. Encerramento (local · `.reversa/010-janela/continuidade/janela5-end.png`) e sequência de eventos (local · `.reversa/010-janela/continuidade/ollama5.json`).

**Limites da prova.** O modelo variou entre tentativas. O laboratório rejeitou uma pausa em bloco Markdown (local · `.reversa/010-janela/continuidade/ollama2.json`) que a interface reconheceu e uma edição que excluiu 8h (local · `.reversa/010-janela/continuidade/ollama3.json`). A aplicação recusou uma resposta sem estrutura válida (local · `.reversa/010-janela/continuidade/ollama4.json`). Nenhuma das três executou o teste. Na janela aprovada, a orientação tornou explícita a regra completa e exemplificou a estrutura do objeto, sem fornecer o código da solução. O teste, o contrato do adaptador e o modelo foram mantidos. A prova demonstra um caso completo, sem estabelecer repetibilidade de todas as respostas do modelo.

**Regressões.** Em Git real com transporte simulado, o marcador de execução permaneceu ausente nas recusas, inclusive teste sem rastreamento em árvore limpa, troca de modelo ou origem remota e commit novo durante a aprovação. A confirmação válida produziu uma única execução. Repetir a chamada, recusar uma nova solicitação, interromper e cancelar não geraram outro processo. Cinco suítes focadas (local · `.reversa/010-janela/continuidade/regression-ok.txt`) somaram 56 aprovações e uma prova opcional pulada. Três cenários de desktop (local · `.reversa/010-janela/continuidade/desktop-results.txt`) passaram para seleção, identidade e retomada após isolar o Git temporário e ajustar a resolução de dependências. Os testes de links de documentação precisaram de execução fora do sandbox. O ensaio de janela acima foi executado separadamente.

**Retomada.** A consulta do Google provou autenticação, sem verificar cota ou disponibilidade para inferência. Eric conduzirá a matriz Linux, incluindo cofre nativo compatível ou recusa segura e abertura efetiva do AppImage, em ambiente com os recursos necessários. Conferir os 113 arquivos do mapa Windows atualizado (local · `.reversa/010-janela/continuidade/windows-t011.json`) antes da comparação. Três arquivos de execução mudaram desde o mapa anterior. Os perfis e binários temporários foram removidos. A 010 segue ativa e a 002 pausada.

Regras sob vigilância em W001 (local · `_reversa_forward/010-comparativo/regression-watch.md`). Fontes em requisitos (local · `_reversa_forward/010-comparativo/requirements.md`), ações (local · `_reversa_forward/010-comparativo/actions.md`), impacto (local · `_reversa_forward/010-comparativo/legacy-impact.md`) e progressão (local · `_reversa_forward/010-comparativo/progress.jsonl`).

## Atualização 2026-12-18

### Google Antigravity no Windows · cota consultada, inferência bloqueada

**Cota semanal do grupo Gemini disponível no momento da consulta.** A CLI oficial 1.6.1 isolada respondeu a `agy usage --json` com saída 0, sucesso e zero turnos. Isso encerra a pendência de **consulta** do Google. Continua pendente a prova de que a sessão do ReversaShip usaria exclusivamente a cota incluída da mesma conta. Nenhuma tarefa foi enviada ao Google.

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | delta-de-contrato-externo | A CLI informa a disponibilidade por grupo. O ACP reutiliza o login compartilhado e a seleção local não distingue duas contas autenticadas. |

**Escopo da prova.** Checkout `12bc92a` com os 113 arquivos do mapa Windows (local · `.reversa/010-janela/continuidade/windows-t011.json`) conferidos. O executável temporário foi obtido da URL oficial do registro T010 (local · `.reversa/010-janela/continuidade/google.json`), com o mesmo SHA-512 e assinatura Google válida. Usou-se o status 0 já confirmado, sem refazer login. A primeira consulta no ambiente restrito saiu com código 1 sem JSON. A consulta autorizada fora dele usou caminho absoluto e ambiente restrito às variáveis de sistema, sem chaves ou seleção Cloud. A saída foi filtrada em memória, sem guardar o JSON, identidade, valores de saldo ou horários. O executável foi removido. PATH, perfil e preferências pessoais preservados. A consulta foi exclusiva da homologação, sem acrescentar sondagem ao [produto](p2-antigravity.md).

#### O que foi possível verificar antes do envio

- **Conta e faturamento.** O seletor em `app/workspace.js` guarda `antigravity-personal`, `personalLogin=true` e o modelo. `desktop/main.cjs` e `desktop/sessions.cjs` usam a conta reservada para o catálogo e a tarefa. Esse identificador representa a opção local. O [status da CLI](https://antigravity.google/docs/cli/reference/) verifica autenticação. O [ACP do Google](https://antigravity.google/docs/ide/extensions/acp/) reutiliza a sessão em cache e o método `oauth-personal` também atende Enterprise. A [autenticação compartilhada](https://antigravity.google/docs/install/) admite seleção de plano e [projeto Cloud faturável](https://antigravity.google/docs/gemini-api/). Um [relato público no Reddit](https://www.reddit.com/r/AntigravityGoogle/comments/1yjcs67/antigravity_2400_broke_google_cloud_pay_as_you_go/) descreve a alternância entre plano pessoal e projeto faturável. A conclusão se baseia na documentação oficial, sem assumir que o problema relatado ocorreu aqui.
- **Gemini API e Cloud.** O Google exclui login por chave Gemini da [consulta de cota](https://antigravity.google/docs/cli/commands/usage/). Em `desktop/antigravity-cli.cjs`, a lista de ambiente exclui chaves, endpoint alternativo, ADC e variáveis de projeto, localização e projeto de cota. O adaptador rejeita `modelProvider` não vazio, `customModelsConfig` e `gcp`, sem passar chave por `_meta`. Isso exclui essas entradas explícitas. Falta confirmar o plano efetivo do login reutilizado no processo ACP.
- **Excedentes.** O arquivo padrão `~/.gemini/antigravity-cli/settings.json` estava ausente antes e depois da consulta. A [referência](https://antigravity.google/docs/cli/reference/) define `useG1Credits=false` por padrão. Segundo os [planos](https://antigravity.google/docs/plans/), desligado impede recorrer a créditos após esgotar a cota pessoal. A ajuda real de `agy acp` 1.6.1 não anuncia `--settings`. O adaptador verifica o arquivo ao conectar e antes de cada envio e, nessa versão, recusa créditos ativos ou configuração inválida. Não houve substituição forçada por processo nem leitura de créditos.
- **Modelo e retomada.** `desktop/antigravity.cjs` procura o ID exato no catálogo da sessão nova ou carregada e confere `model.currentValue` nas opções ACP, modo `default` e esforço escolhido quando aplicável. O caminho antigo `session/set_model` aceita sucesso sem reler o ID. A cota do grupo não confirma o modelo exato. Não houve seleção real de modelo nem abertura de sessão ACP real.

#### Testes e condição para retomar

Passaram os 12 casos de `test/antigravity.test.cjs` e os 7 de `test/account-login.test.cjs`. Estes últimos cobrem o login genérico e não certificam a conta Google. A suíte Google cobre também recusa de configuração insegura, mudança de modelo, limite sem reenvio, permissões e cancelamento.

Em ensaio adicional em memória, `driverFor.google` recebeu a ajuda real da CLI isolada, status simulado e transporte ACP fictício. A configuração resultante foi `acp --sandbox --disable-telemetry`. O adaptador recusou outra conta local, confirmação ausente e modelo divergente. Houve pausa e retomada por `session/load` da mesma conversa sem sessão substituta. Duas decisões simuladas de autorização única passaram por quatro verificações nativas de edição, antes e depois da decisão, sem escrita pelo agente simulado. Comandos, saída da pasta e edição da política foram recusados.

**Controle negativo.** Ao representar outra conta no servidor fictício, mantendo status 0, catálogo e sessão idênticos, o adaptador aceitou o envio simulado. Nenhuma conta real foi trocada. Falta um sinal oficial, verificável sem expor identidade, que vincule a sessão ACP à mesma conta e ao plano pessoal sem faturamento alternativo no início e na retomada. Antes de qualquer inferência, confirmar também o ID ativo exato, a cota aplicável disponível e os excedentes desligados nesse processo. Enquanto o vínculo permanecer indeterminado, não enviar `session/prompt` real. A CLI isolada foi usada por caminho absoluto no laboratório. A descoberta normal do aplicativo continua procurando o executável instalado.

A 010 permanece ativa com 11 ações concluídas. T011 não foi repetida. Linux segue separado e a 002 permanece pausada. Sem mudança de produto, MCP, motor ou fluxo, instalação ou publicação.

**Regra sob vigilância** W001 (local · `_reversa_forward/010-comparativo/regression-watch.md`). **Fontes da 010** requisitos (local · `_reversa_forward/010-comparativo/requirements.md`), ações (local · `_reversa_forward/010-comparativo/actions.md`), impacto (local · `_reversa_forward/010-comparativo/legacy-impact.md`) e progressão (local · `_reversa_forward/010-comparativo/progress.jsonl`).

## Atualização 2026-12-19

### T012 · Conta e cobrança na sessão ACP do Antigravity

**Envio bloqueado no código local.** A CLI oficial 1.6.1 devolveu o mesmo identificador de plano na criação e nas duas formas de retomada. Duas contas podem compartilhar esse plano. A sessão não forneceu prova estável de qual conta pessoal foi selecionada nem de que o pedido usaria exclusivamente a cota incluída. O login e a consulta semanal já respondem e não foram repetidos. A confirmação da pessoa no seletor não libera o envio.

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Google ACP | delta-de-contrato-externo | A CLI anuncia o plano e o comando de uso sem atestar o titular ou a modalidade de cobrança efetiva da sessão. |
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Adaptador Google | regra-alterada | O catálogo continua disponível com os pré-requisitos anteriores. Trabalho novo, retomada e envio em sessão já aberta ficam bloqueados. |
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Regressão | regra-nova | O teste exige recusa antes do despacho, inclusive com cadastro local confirmado, catálogo e tier coincidentes. |

#### Prova sem geração no Windows

O mapa da T011 (local · `.reversa/010-janela/continuidade/windows-t011.json`) conferiu nos 113 arquivos antes da alteração. A cópia temporária do executável da T010 (local · `.reversa/010-janela/continuidade/google.json`) passou na conferência de SHA-512 e assinatura Google LLC. Execução direta por caminho absoluto com `agy acp --sandbox --disable-telemetry --include-default-customizations=false --log-file NUL`, diretórios temporários, pasta de trabalho vazia e ambiente restrito sem chaves ou seleção Cloud. Nenhum servidor MCP fornecido. Somente indicadores de presença, tipo e igualdade foram registrados. Sem guardar valores pessoais, identificadores de sessão, saídas integrais ou dados de consumo.

O ambiente restrito devolveu `-32000` em `session/new`. Na execução autorizada fora dele, a própria CLI reutilizou a autorização existente. Não houve autenticação interativa, logout, leitura de cofre pelo diagnóstico, cópia de credenciais, alteração do perfil, consulta a logs ou uso de interfaces privadas. O executável e os diretórios temporários foram removidos.

| Operação real | Evidência filtrada |
|---|---|
| `initialize` | ACP v1, suporte a load e resume. `agentCapabilities.auth` continha somente `logout`. `agentCapabilities._meta.antigravity.tier` era verdadeiro. |
| `session/new` | Sessão vazia. `_meta.antigravity` continha somente `tier`, com `id`, `name` e `upgradeUri`. Nenhuma opção de autenticação ou cobrança identificada. |
| `session/load` | Novo processo, mesmo ID de sessão conferido em memória, mesmos campos e mesmo ID de plano. É a operação de retomada usada pelo adaptador. |
| `session/resume` | Outro processo, mesmo ID de sessão, mesmos campos e mesmo ID de plano. Verificação adicional, sem substituir o caminho do aplicativo. |

Nos três casos, a própria sessão anunciou `usage` em `available_commands_update`. O [changelog da CLI 1.5.31](https://antigravity.google/docs/changelog/?tab=cli&version=1.5.31) descreve `/usage` como consulta de contexto, consumo e cota sem inferência. A invocação de [comandos de barra no ACP](https://agentclientprotocol.com/protocol/v1/slash-commands) usa `session/prompt`. Nesta inspeção anterior ao prompt, confirmou-se o anúncio sem executar o comando. Nenhum prompt, seleção de modelo ou geração real. O contrato de uso não promete prova de identidade ou exclusão de cobrança alternativa.

#### Limites do contrato

- A [extensão 1.4.0](https://antigravity.google/docs/changelog/?tab=extensions&ide=jetbrains&version=1.4.0) descreve o tier nas respostas a `authenticate`, `session/new`, `session/load` e `session/resume`. Confirmamos a estrutura nas três operações de sessão. Não chamamos `authenticate`. O [Google](https://antigravity.google/docs/ide/extensions/acp/) inclui contas pessoais e Enterprise no método `oauth-personal`. A lista de métodos disponíveis não identifica o usado.
- A [autenticação do ACP](https://agentclientprotocol.com/protocol/v1/authentication) exige anúncio de `auth.status` para consultar `auth/status`. Faltou a capacidade, portanto a consulta não foi feita. Mesmo quando disponível, o protocolo limita `accounts` à exibição e proíbe usar seus campos como identificador estável. Os campos `email` e `plan_tier` da [linha de status da TUI](https://antigravity.google/docs/cli/statusline/) pertencem a outra interface.
- A [preferência de créditos](https://antigravity.google/docs/cli/credits/) restringe excedentes. O [valor padrão](https://antigravity.google/docs/cli/reference/) de `useG1Credits` é falso. A ajuda ACP desta versão não anuncia `--settings`. O ambiente filtrado elimina entradas explícitas, mas o tier não certifica o método ativo, a ausência de projeto faturável ou a política efetiva de créditos para aquele pedido.

#### Bloqueio, testes e retomada

Em [desktop/antigravity.cjs](../../desktop/antigravity.cjs), `ANTIGRAVITY_UNVERIFIED_SESSION` interrompe `start` antes de abrir ou carregar a sessão do projeto. Em `turn`, interrompe inclusive uma sessão já aberta antes de preparar instruções, chamar `onDispatch` ou enviar conteúdo. Sem reenvio, troca de sessão, conta, modelo ou provedor. A verificação de catálogo continua independente. Esta regra substitui a orientação anterior de execução após confirmação manual.

O teste de recusa falhou antes da correção e passou depois. Com dependências do aplicativo instalado via `NODE_PATH` apenas no processo de teste, passaram 23 casos de `antigravity.test.cjs` (14), `account-login.test.cjs` (7) e `resume.test.cjs` (2). As duas últimas suítes cobrem fluxos gerais. O [teste Google](../../test/antigravity.test.cjs) verifica a recusa com ou sem tier, sessão atual ou diferente e nenhum despacho. Somente nos testes do transporte fictício posterior ao bloqueio a guarda é simulada, inclusive para verificar a recusa de ID divergente em load. Não houve troca real A/B, validação de faturamento real ou homologação de inferência.

**Para desbloquear**, exigir contrato oficial que permita vincular localmente a seleção original a uma identidade pessoal estável e à cobrança exclusiva pela cota incluída na mesma sessão, antes de cada envio e após retomada. Revalidar com A e B de mesmo plano, campo ausente, sessão trocada, API, Cloud, Enterprise, créditos e retomada. Conferir também modelo ativo e disponibilidade aplicável. Qualquer dúvida mantém a recusa. Repetir login ou cota não resolve essa lacuna.

A 010 soma 12 ações concluídas. O mapa T011 é a referência anterior à T012. Linux permanece separado e a 002 segue pausada. Sem instalação, publicação ou mudanças no MCP ou no motor. W001 (local · `_reversa_forward/010-comparativo/regression-watch.md`) preservada. Ver requisitos (local · `_reversa_forward/010-comparativo/requirements.md`), ações (local · `_reversa_forward/010-comparativo/actions.md`), impacto (local · `_reversa_forward/010-comparativo/legacy-impact.md`) e progressão (local · `_reversa_forward/010-comparativo/progress.jsonl`).

## Atualização 2026-12-19

### T013 Modelo exato no Antigravity

**Vigente por decisão de Eric.** Esta atualização substitui a condição de desbloqueio da T012 e toda exigência anterior de comprovar conta pessoal, cobrança ou cota Google. O [guia do Antigravity](p2-antigravity.md) contém as instruções atuais. A 010 soma 13 ações concluídas. A 002 continua pausada.

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Cliente Google | regra-removida | O Google administra login, conta, cota e créditos. Retiradas as sondagens, a configuração de créditos e a confirmação manual. |
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Seletor e catálogo | regra-alterada | A opção gerida pelo Antigravity mantém a referência local de projetos salvos. Os outros provedores conservam a escolha de conta. |
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Sessão ACP | regra-alterada | Início, novo turno e retomada exigem confirmação do modelo original pela sessão. Divergência impede envio ou interrompe o turno. Sem fallback. |
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Testes | regra-nova | Simulação do seletor, IPC, gerenciador de sessões e transporte JSON-RPC comprova as condições de despacho e recusa. |

O [contrato de autenticação do Google](https://antigravity.google/docs/ide/extensions/acp/#authentication) prevê reutilização do login pela CLI. O app recebe os erros ACP e utiliza [opções de sessão](https://agentclientprotocol.com/protocol/v1/session-config-options) para conferir modelo, modo padrão e raciocínio escolhido. A proteção de edição e W001 (local · `_reversa_forward/010-comparativo/regression-watch.md`) continuam vigentes.

#### Verificação local da T013

Windows x64, Node 24.18.0, manifesto 0.2.2, base 12bc92a com alterações locais. 63 resultados aprovados (local · `.reversa/010-janela/continuidade/t013-tests.tap`) em seis suítes, incluindo 21 do Google. O checkout não resolvia js-yaml. A execução usou NODE_PATH somente no processo de teste com as dependências já disponíveis em resources/app/node_modules do ReversaShip instalado. O mapa da T013 (local · `.reversa/010-janela/continuidade/windows-t013.json`) registra o comando exato, os filtros e os SHA-256 dos sete arquivos do escopo e do TAP. O mapa da T011 permanece histórico.

- O servidor simulado em subprocesso respondeu por stdio ao transporte real, reproduziu o histórico na retomada e anunciou a configuração. O adaptador isolou a resposta do turno atual. A simulação de Sessions manteve modelo e conversa em retomadas com e sem reinício do cliente e recusou o modelo ausente.
- Os testes cobriram autenticação exigida, conversa inexistente, indisponibilidade, cota, ausência de confirmação e mudança de modelo durante o turno. Nenhum uso de login ou serviço real. A janela foi simulada. As instruções locais do projeto foram substituídas no teste. Fora da seleção ficaram Ollama real e dois testes Git de autorização de outros adaptadores.
- Para retomar antes de empacotar, confira os hashes no checkout local, inclusive arquivos ainda sem rastreamento. Uma prova ao vivo de catálogo, prompt e retomada exige autorização separada para uso. Nenhuma instalação, geração de pacotes, publicação ou transferência nesta rodada. Linux e homologação gráfica permanecem fora desta evidência.

Requisitos (local · `_reversa_forward/010-comparativo/requirements.md`) · Ações (local · `_reversa_forward/010-comparativo/actions.md`) · Impacto (local · `_reversa_forward/010-comparativo/legacy-impact.md`) · Progresso (local · `_reversa_forward/010-comparativo/progress.jsonl`)
