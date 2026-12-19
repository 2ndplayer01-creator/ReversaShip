# ReversaShip 0.2.3 · Candidata local de 19/12/2026

Base pública v0.2.2. Consulte a [validação final no Windows](#validação-final-no-windows) e a [auditoria Medallion](#auditoria-medallion). Não há publicação ou instalação desta versão.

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

## Auditoria Medallion

**Histórico da auditoria 011 em 19/12/2026.** Base `2359a7855da81e3bea908cda183fc1676dd530b3` com diff local de testes e documentação. A ordem de Eric é validar o mérito, atualizar a documentação e revisar o diff antes de qualquer publicação. O rs-26, seu bundle e o NSIS existente antecedem a auditoria. O SHA-256 do instalador preservado é `4c588af8a25eb50ea233dc69d5d50b0a854027f1cbf2f16f24f0abc81ef785c6`.

A [matriz por suíte](../test/MEDALLION.md) registra fronteira, plataforma, risco, decisão e justificativa. O [mapa](../test/medallion-suites.json) e o disco contêm os mesmos 46 arquivos, sem repetição. Ouro tem uma suíte e o replay à parte, Prata tem 36 e Bronze tem nove. A ordem do inventário segue a auditoria. O [executor](../scripts/test-medallion.cjs) continua único. Nenhuma camada é uma opção do produto.

### Quatro falhas de janela

Histórico da auditoria 011, anterior à [decisão sobre a abertura com Git](#abertura-de-projetos-com-git).

1. **Compose com adaptador.** No rs-26 o teste esperava “Aprovar plano” por 25 segundos. O bloqueio ocorre antes de SSH ou Docker. A abertura explícita cria a política ausente, o Git vê `?? .reversa/reversa-config.json` e [cleanRevision](../desktop/delivery.cjs) recusa o commit. O [leitor da receita](../desktop/update-profile.cjs) exige pasta limpa.
2. **Método manual com atestados.** A mesma causa impede até a revisão sem Docker. Ambos os caminhos partem de um repositório descartável limpo. Para cada um, o [teste de janela](../test/desktop.test.cjs) da auditoria conferia o arquivo ausente antes da abertura, a política resultante e o estado do Git. Sem regra prévia, a 011 exigia a mensagem de bloqueio, ausência de aprovação, lista de operações vazia e nenhuma referência entregue. Com `/.reversa/reversa-config.json` já declarado na fixture, percorre todas as confirmações, a verificação e o retorno. [Prata](../test/updates.test.cjs) também recusa um arquivo comum não rastreado e uma receita versionada removida.
3. **Modelo sem cadastro.** O enunciado antigo exigia vinculação antes de qualquer escolha. O [comparativo vigente](addenda/010-comparativo.md#comparação-por-conexão) permite a CLI gerida e o serviço local. O [seletor](../app/workspace.js) oferece Antigravity e Ollama mesmo com a lista de contas cadastradas vazia. A janela exige escolha explícita, sem modelo nem Salvar habilitados. A navegação de documentos homônimos, o erro legível do Mermaid e o texto original têm teste independente.
4. **Quatro abas.** A [decisão 001](addenda/001-edicao-local.md#resumo-da-entrega) só permite migrar ausência confirmada. O cenário injetava uma recusa onde não havia política. Agora prepara uma recusa v1 pelo [gravador real](../desktop/edit-policy.cjs) na pasta temporária. Confere que abrir e cancelar mantêm o bloqueio. Salvar concede apenas o caminho sugerido, sem duplicar resposta ou trocar de tarefa.

**Escopo original da 011.** Havia uma pré-condição incorreta nas fixtures de sucesso e há impacto real em repositórios equivalentes sem política nem regra de exclusão. A abertura muda o estado do Git, embora ninguém tenha editado o código. O bloqueio é correto. A decisão ficou aberta até a [correção posterior](#abertura-de-projetos-com-git). Não se criou exceção em `cleanRevision`, regra automática de exclusão, commit de permissão ou alteração do fluxo. A política de cada projeto deve ser revista pelo responsável antes da entrega.

### Controles negativos

O [laboratório reproduzível](../test/medallion-controls.cjs) executou 18 pares, cada um com uma aprovação na cópia íntegra e uma falha `ERR_ASSERTION` quando a garantia foi removida. Usou processos separados e fontes copiadas. As falhas induzidas não entram na soma de `npm test`. A [inspeção caso a caso](../test/MEDALLION.md#inspeção-dos-casos-críticos) distingue os valores da fixture do comportamento observado.

| Prova | Quebra introduzida apenas na cópia | Efeito detectado |
|---|---|---|
| [Codex](../test/executor.test.cjs) · 1 | Permitir fallback ao abrir a conversa com modelo escolhido. | O teste agora verifica a opção enviada no início e a identidade da conversa ao retomar. O servidor é simulado. |
| [Google](../test/antigravity.test.cjs), [Claude](../test/anthropic.test.cjs), [Ollama](../test/ollama.test.cjs) e [OpenRouter](../test/openrouter.test.cjs) · 5 | Aceitar o modelo divergente em cada driver ou permitir fallback na consulta auxiliar OpenRouter. | Quatro recusas deixariam de ocorrer. O payload auxiliar permitiria substituição. A ferramenta de tarefa é válida no controle com o modelo correto. |
| [Cofre](../test/openrouter.test.cjs) · 1 | Aceitar backend Linux `basic_text`. | O cadastro deixaria de recusar proteção inadequada. Cofre simulado. |
| [Consentimento e Git](../test/updates.test.cjs) e [retomada](../test/session-recovery.test.cjs) · 3 | Ignorar confirmação, omitir não rastreados ou aceitar histórico de outra pasta. | Aprovação, plano ou recuperação deixariam de ser recusados. |
| [Limpeza](../test/storage.test.cjs) · 2 | Pular inspeção de cache ou admitir a cópia mais recente para revisão de descarte. | Cache desconhecido perderia proteção ou a lista de candidatos incluiria o último conjunto. |
| [Atualização do app](../test/app-update.test.cjs) · 3 | Omitir confronto com manifesto, digest da origem ou nova leitura do hash antes da troca. | Pacote divergente ou modificado seria aceito. As operações usam arquivos sintéticos e lançamento simulado. |
| [Seletor simulado](../test/antigravity.test.cjs), [janela](../test/desktop.test.cjs) e [controles](../test/medallion.test.cjs) · 3 | Pré-selecionar modelo, habilitar Salvar sem escolha ou permitir IDs repetidos. | A VM, o Electron e o interpretador detectam as quebras em fronteiras distintas. |

### Evidência reproduzível

Windows x64, Node 24.18.0, Electron 45.6.2 e Playwright Core 1.63.0, pela fonte. O CLI GitHub e a licença já conferiam com os hashes do preparador. Variáveis de credenciais, opt-ins e alvos externos removidas do ambiente de teste. Git entre laboratórios locais, sem conta real, Docker real ou dados de produção. A sandbox bloqueou o Electron e uma junção. Os ensaios correspondentes passaram no host autorizado. Falhas iniciais de preparação da cópia foram corrigidas antes de contar os controles.

| Execução | Resultado |
|---|---|
| Pré-auditoria rs-26, `npm.cmd test` | 456 testes, 446 aprovados, quatro falhas e seis pulados. |
| [Janela ajustada](../test/desktop.test.cjs), sete casos focados | Sete aprovados, zero falhas e zero pulados. Duas rotas limpas, dois bloqueios, seletor, documentos e quatro abas. |
| [Replay](../scripts/test-tour-desktop.cjs) anterior à [012](#tutorial-interativo) | 73 passos a 200%, sem requisições externas, fora da contagem do Node. |
| [Controles](../test/medallion-controls.cjs), `node test/medallion-controls.cjs --electron` | 18 de 18 regressões detectadas, com controle positivo anterior para cada uma. |
| Conjunto final da 011, `npm.cmd test` | Saída 0. Dos 460 testes, 454 passaram, zero falharam, zero foram cancelados e seis ficaram pulados. As três rodadas tiveram os mesmos totais. |

O acréscimo de quatro casos vem dos dois bloqueios de atualização, do seletor separado e da resposta de ferramenta OpenRouter com modelo divergente. A rodada final incluiu os reforços no hash da origem, no diretório de confirmação, na árvore não rastreada e na abertura do Codex sem fallback. Não some as rodadas nem os testes focados.

| Camada interna | Arquivos | Casos Node | Aprovados | Pulados |
|---|---:|---:|---:|---:|
| Ouro | 1 | 48 | 44 | 4 |
| Prata | 36 | 342 | 340 | 2 |
| Bronze | 9 | 70 | 70 | 0 |

O índice local `index.json` liga cada arquivo ao próprio hash, ao intervalo de casos em `windows-011.txt` e aos nomes dos pulados. A classificação foi conferida pelos títulos, inclusive as variantes parametrizadas. O replay é contado separadamente.

**Pulados.** Um caso de limpeza com link externo de AppImage requer Linux. Quatro casos de janela dependem de conta ou fixture autorizada (interromper e arquivar, documentar e retomar, ajuda real e revisão real). Um caso requer Ollama real. Veja [variáveis e limites](../test/MEDALLION.md#credenciais-alvo-e-opt-in). Continuam sem homologação a instalação limpa, a troca do aplicativo instalado, o cofre nativo e a janela do Linux, os serviços externos e as operações reais de entrega.

Para repetir os casos focados pela fonte com os opt-ins ausentes, use o comando abaixo na raiz do checkout.

```powershell
node --test --test-concurrency=1 --test-reporter=tap --test-name-pattern='^(Ambiente e produção · atualização|modelo do projeto sem cadastro|documentos homônimos|janela Windows mantém)' test/desktop.test.cjs
```

Os registros históricos locais são `.reversa/rc-0.2.3/windows.txt`, `diagnostico.tap` e `controle.tap` nessa pasta, além de `release/ReversaShip-0.2.3.auditoria.json`. Os registros desta auditoria ficam em `.reversa/medallion-023/`, fora da distribuição. Os hashes abaixo identificam os arquivos coletados, que incluem tempos variáveis.

| Arquivo local | SHA-256 |
|---|---|
| `windows-011.txt` | `80d423f6c2cf65ec75896c5d4672413924fcdf63a53dc6b896ffb287cf8cf7f2` |
| `index.json` | `f6c9b5a4f1a81743037bdcc68346dd4be2204c4f747c958e03b838cf3abf4519` |
| `desktop.tap` | `c802f77d95b2e99d095eda42e96992c64d00132ff6436f2660f75bce4d215471` |
| `replay-host.txt` | `45080cb9bb2d391e1d9132f3467f94f80c7235d0aacdcebf0addf4cea43a73d9` |
| `controls-18.txt` | `2d11db7ddd9806430236fa6d8e2233bcb01be12bc924be4603337fd76155e21e` |

### Abertura de projetos com Git

Eric confirmou a correção antes da 0.2.3. Na abertura explícita, o [gravador de edição](../desktop/edit-policy.cjs) mantém o padrão para pastas sem Git. Em uma raiz Git normal e isolada, a [verificação local](../desktop/edit-policy-git.cjs) exige ausência no disco, no índice e em HEAD. Sem regra eficaz anterior, acrescenta apenas `/.reversa/reversa-config.json` a `.git/info/exclude` antes de publicar o arquivo próprio. Preserva os bytes anteriores e verifica o efeito no Git. A descoberta passiva não grava.

Subpasta de outro repositório, raiz redirecionada, diretório Git compartilhado ou não verificável interrompem a criação automática. Isso vale também para a raiz principal com worktree vinculada. A gravação automática limita a leitura do exclude a 1 MiB. A regra local persiste e pode valer em worktrees criadas posteriormente. Confira o exclude antes de vincular outro checkout. Uma falha de escrita permite reverter apenas o acréscimo comprovado. As duas escritas não são atômicas em conjunto. Após interrupção abrupta ou conflito, confira a política, o exclude e eventual trava antes de repetir.

**Se a candidata anterior já criou o arquivo**, o conteúdo v1 não comprova autoria. Confira `git status --porcelain --untracked-files=all` e revise a origem de `.reversa/reversa-config.json` e as permissões com o responsável. Use Ambiente e produção → Permissão de edição para rever a decisão. O app preserva o arquivo, inclusive se ele reproduzir o padrão, e indica o caminho quando está não rastreado. A exigência de Git limpo continua integral.

**Após a correção no Windows.** Passaram 22 testes de política, oito de janela e sete de contratos focados. Os três casos de restauração já integram os 22. Os 20 controles detectaram as regressões induzidas. A janela usou Git real em repositórios descartáveis e parou antes de operações de entrega nos oito casos focados.

**Prova anterior à correção.** No Windows, 13 de 22 testes de política passaram. Na janela, 1 de 8 passou. Cinco registraram a política indevida no Git e dois não encontraram a orientação para uma política anterior. A recusa versionada passou. O registro local de `BUG-20261219-OMHD` em `_reversa_bugs/projetos/` reúne os diffs e as evidências por etapa. Compare com a [repetição focada](../test/MEDALLION.md#abertura-com-git) separadamente da auditoria 011. O laboratório WSL disponível só tem Docker Desktop e não foi usado.

**Retrospectiva da correção em Linux.** A confirmação recebida do ambiente separado registrou **56 aprovados e um teste específico do Windows pulado**. Foram usados Node 24.24.0, Git 2.56.1 real e diretório temporário isolado nas provas focadas de [edit-policy](../test/edit-policy.test.cjs), [edit-policy-ui](../test/edit-policy-ui.test.cjs) e [updates](../test/updates.test.cjs). O caso exclusivo do Windows verifica o diálogo nativo para chave protegida. Não houve execução gráfica no Linux. O resultado é independente do replay Windows e da contagem da auditoria 011.

### Tutorial interativo

A 012 atualiza as telas da Calculadora nos mesmos sete capítulos. O [roteiro](../app/tour-film.js) fornece fragmentos HTML inertes. O [reprodutor](../app/tour.js) usa os estilos do aplicativo, o navegador de documentos e o circuito da Casa de máquinas. Os formulários não recebem os manipuladores do aplicativo. O cursor indica o que aconteceria e a navegação avança apenas a demonstração.

| Tela | Diferença encontrada e estado atual |
|---|---|
| [Contas conectadas](../app/workspace.js) | A fita anunciava Google e OpenRouter como “A implementar” e mostrava apenas o nome para o Codex. Agora o seletor oferece OpenAI, OpenRouter e Claude. A conta fictícia aparece conectada. O aviso da API da Anthropic explicita cobrança e independência da assinatura. Os campos de chave ficam vazios. Sugestões de resposta e Interpretação de perguntas têm controles próprios acima de GitHub. |
| Modelo do projeto | O diálogo trazia uma única conta. Agora inclui as três vinculadas, Google gerido pelo Antigravity e Ollama neste computador. Os catálogos fictícios mostram nome e ID exato ou modelo com tag. O exemplo volta ao Codex para salvar. |
| [Projeto e edição](../app/edit-policy.js) | O tutorial saltava da lista para o projeto. A criação mostra a edição marcada. A abertura preserva a configuração da Calculadora. Ambiente e produção mostra o escopo e o diálogo exibe os caminhos existentes, sem salvar. |
| Documentação e Trabalho | A fita continha 38 documentos, o reprodutor montava seis e sobrava a ação de voltar ao Trabalho. Agora o total acompanha os seis exemplos, com busca, atalhos, localização e preparação do site. Os avisos de cobertura insuficiente somem após a revisão. |
| [Barra do app](../app/app-update.js) e [entrega](../app/deploy.js) | A oferta ausente agora simula uma versão anterior recebendo o aviso da 0.2.3, com Ver novidades, Atualizar e Depois. A entrega conserva o envio simples e o fluxo gerenciado separados. Deploy local esclarece o limite de acesso externo e Como atualizar inclui a opção de executor na pasta do projeto. |

**Prova focada pela fonte em Windows x64.** Base `2359a78` com os diffs anteriores, Node 24.18.0 e Electron 45.6.2. Os [testes do roteiro e do circuito](../test/MEDALLION.md#tutorial-da-candidata-023) passaram nos seis casos. O replay independente concluiu **84 passos a 100% e 84 a 200%** em janela de 730 × 590, com perfil descartável e zero solicitações HTTP(S) ou WS(S). A sandbox encerrou o Electron com `0x80000003`. A execução fora dela usou janela fora da tela, sem ponte do desktop. O replay aguardou os visores 6, 5, 20 e 5 e verificou retorno, pulo, teclado, foco, movimento reduzido, circuito com 2, 4 e 7 agentes e entrega final com 2 + 3 = 5.

**Sensibilidade e inspeção visual.** Ao substituir em memória apenas os quadros anteriores `connected` e `model`, o teste acusou o roteiro obsoleto e a lista incompleta em Modelo e Salvar. A revisão visual amostrou as telas alteradas em 730 × 590 e 1280 × 800, inclusive com zoom de 200%. A legenda cobria alvos e a origem da calculadora. A correção reposiciona a legenda e rola o painel, sem reduzir os controles do aplicativo. Em 365 × 295 CSS, textos longos exigem rolagem na legenda. Não houve extravasamento horizontal nos painéis medidos. Os arquivos locais de conferência ficam em `.reversa/012-telas/`, fora do produto.

A rodada focada da 012 não repetiu as 46 suítes, não validou catálogos ao vivo, instalação ou servidor e não abriu projetos reais. As imagens de conferência não fazem parte da interface.

### Validação final no Windows

A revisão local reúne a auditoria Medallion, a [correção da abertura com Git](addenda/bug-BUG-20261219-OMHD-v001.md#regra-de-abertura) e o [tutorial interativo](#tutorial-interativo). O diff parte de `2359a78`. O instalador dessa base foi preservado à parte com seus três arquivos laterais. O bundle e as listas de fontes daquele preparo também são históricos.

No Windows x64, `npm test` terminou com código 0 pela fonte, com Node 24.18.0, Electron 45.6.2, Playwright Core 1.63.0 e dependências do lockfile. **471 de 477 testes passaram.** Nenhuma falha, cancelamento ou pendência. Seis casos foram pulados.

| Camada | Suítes | Casos | Aprovados | Pulados |
|---|---:|---:|---:|---:|
| Ouro | 1 | 54 | 50 | 4 |
| Prata | 36 | 353 | 351 | 2 |
| Bronze | 9 | 70 | 70 | 0 |

O replay separado no Electron concluiu **84 passos a 100% e 84 a 200%**, com dados fictícios, sem solicitações HTTP(S) ou WS(S). A suíte inclui os 22 casos de política de edição e os oito cenários focados de Git na janela. Os 20 controles negativos da correção são uma prova anterior de sensibilidade e ficam fora da contagem.

Um teste de limpeza do AppImage requer Linux. Quatro testes de janela requerem conta ou documentação de laboratório autorizada para interromper e arquivar, documentar e retomar, pedir ajuda ou revisar. O sexto exige geração real pelo Ollama. Os [opt-ins](../test/MEDALLION.md#credenciais-alvo-e-opt-in) ficaram desativados. Os registros brutos e as razões por caso ficam no laboratório local, fora do Git.

As provas usam Git local e perfis temporários. Não demonstram paridade entre executores, inferência real em serviços externos, cobrança, instalação, troca da versão instalada, cofre nativo em Linux ou operação real de servidor. O ensaio Linux anterior foi focado. A geração do AppImage e a validação gráfica no Linux continuam pendentes.

### Retomada da candidata

Use o mesmo commit e a mesma árvore Git limpa para o NSIS Windows x64 e o AppImage Linux x64. Compare o manifesto SHA-256 dos blobs do Git com a árvore Linux sem conversão de fim de linha. O manifesto de trabalho Windows registra os bytes locais, inclusive CRLF. Confira o commit, a versão e o SHA-256 no comprovante de cada pacote. O NSIS não foi instalado e esta revisão não foi publicada.

A SDD permanece única, de nível completo, com cinco módulos. A 012 encerrou as quatro ações, a 010 encerrou na T013 e a 002 continua pausada. O estado nativo conserva as cinco fases pendentes e os checkpoints originais. Antes de qualquer publicação futura, confira novamente a tag e os rascunhos com acesso autorizado.

## Reprodução futura dos pacotes

Use Node 24 e o lockfile desta revisão. Execute `npm ci`, depois `npm test` no Windows e `npm run dist` nativamente em cada sistema. O build usa `--publish never`. Em árvore Git limpa, confira o commit e o SHA-256 no comprovante ao lado do pacote. Um AppImage extraído ainda precisa ser aberto para validar a interface.
