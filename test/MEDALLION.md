# Testes Medallion

[Resultados e decisões da 0.2.3](../_reversa_sdd/adendo-0.2.3.md#auditoria-medallion) · [Mapa](medallion-suites.json) · [Executor](../scripts/test-medallion.cjs) · [Controles negativos](medallion-controls.cjs)

As camadas organizam os testes internamente. O nome histórico de um interpretador, o nome do arquivo e a quantidade de casos não medem confiança. Para revisar um risco, procure a ação executada e o efeito observado. Uma verificação de roteiro não prova que o elemento aparece na tela.

## Executar e interpretar

Com Node 24 e as dependências do lockfile já disponíveis, use `npm test` no Windows x64, com Git e sessão gráfica. O executor exige que cada `test/*.test.cjs` apareça exatamente uma vez no mapa, confere a plataforma, prepara o GitHub CLI, roda o replay e chama o Node em série para os 48 arquivos. O preparo pode baixar o CLI se os hashes locais não conferirem. Para trabalhar sem acesso externo, confira antes os dois hashes e o marcador em [prepare-github.ps1](../scripts/prepare-github.ps1).

- Um arquivo pode ser investigado com `node --test --test-concurrency=1 test/updates.test.cjs`. Isso não executa o validador do mapa nem o replay.
- Para conferir só o replay, use `node_modules\.bin\electron.cmd scripts/test-tour-desktop.cjs` no Windows. O código de saída dele também conta para o resultado global. As contagens do Node excluem o replay.
- Para testar a sensibilidade, use `node test/medallion-controls.cjs --electron` separadamente. São 20 controles com Electron e 19 sem janela. Os dois de abertura Git removem a proteção local ou ampliam a regra para a pasta inteira na cópia de teste. Os processos usam uma cópia temporária em `test/rs-controls-*`, com dados fictícios. O script compara um caso íntegro com o mesmo caso sob uma única alteração, restaura a cópia e ao fim remove a árvore criada. Exige um teste selecionado e falha por asserção. Fragmento ausente, falha de carga, cancelamento e teste pulado invalidam a prova. O script de apoio fica fora das 48 suítes.
- Registre revisão e diff, sistema, versões, fonte ou executável, comando, serviços substituídos, opt-ins, aprovados, falhos, cancelados, pulados e resultado independente do replay. A [evidência da candidata](../_reversa_sdd/adendo-0.2.3.md#evidência-reproduzível) identifica os registros locais.

**Plataformas.** W indica o alvo Windows desta validação. N indica caso Node sem homologação multiplataforma implícita. FS exige criação de arquivos temporários e, onde indicado, links e junções. Git usa repositórios descartáveis. VM indica execução de funções ou trechos reais em contexto JavaScript com dependências substituídas. W/L sim. indica seleção explícita das regras Windows e Linux no teste. L nativo exige Linux. Uma janela pode existir dentro de uma suíte de contratos, como no MCP. Somente o fluxo de janela como objetivo central está em Ouro.

## Regressões funcionais após rs-34

A [matriz de rastreabilidade](../CHANGELOG.md#validação) liga as quatro fichas aos contratos e à evidência local. As 48 suítes permanecem nas mesmas camadas. Estes seis casos fazem parte de duas suítes existentes.

| Camada e arquivo | Casos | Critério |
|---|---:|---|
| Prata · [mcp.test.cjs](mcp.test.cjs) | 2 | Duas aprovações no mesmo turno, com gravação normal e invertida. Avisos na ordem das perguntas, versões distintas, sem aviso extra ao repetir o ID. |
| Prata · [mcp.test.cjs](mcp.test.cjs) | 2 | Cada recibo retira apenas a pendência respondida. Com uma ou duas respostas, o recurso e a consulta de documentação retornam ao estado em andamento. Uma pergunta comum continua visível. |
| Prata · [mcp.test.cjs](mcp.test.cjs) | 1 | Saída de subprocesso ACP no prompt de retomada. Verificar conversa, modelo, sinal de interrupção, aviso e leitura do recurso. |
| Ouro · [desktop.test.cjs](desktop.test.cjs) | 1 | Busca em Electron com bloco delimitado, código indentado e prosa. Conferir arquivo de teste, linha, foco, texto literal e quebras. |

Na fonte anterior à correção, os seis falharam por asserção em 19/12/2026. Usar Node 24, dependências existentes, ambiente temporário sem credenciais nem opções de testes reais, perfil descartável e loopback local. O filtro abaixo não executa os demais casos, o instalador ou o replay.

```powershell
node --test --test-concurrency=1 --test-reporter=spec '--test-name-pattern=duas aprovações no mesmo turno|queda do Antigravity durante o prompt|recibos removem só|busca documental foca' test/mcp.test.cjs test/desktop.test.cjs
```

Consultar o [relatório da rodada](../CHANGELOG.md#validação) para resultados e limites. Não somar a linha de base, as repetições ou a inspeção original.

## Tutorial da calculadora 015

Em 19/12/2026, Windows x64, Node 24.18.0 e Electron 45.6.2, fonte local com 013 e 014. O [ajuste do tutorial](../CHANGELOG.md#024) preservou a ordem, os alvos e as ações dos 84 passos. O mapa segue com 48 suítes, todas presentes uma vez. O replay permanece separado.

- `node --test --test-reporter=spec test/tutorial.test.cjs` passou nos cinco casos, sem falhas, cancelamentos ou pulos. A suíte confere a estrutura e a ausência de superfícies externas.
- `node_modules\.bin\electron.cmd scripts/test-tour-desktop.cjs` passou nos 84 passos a 100% e nos 84 a 200%. O replay confere as legendas de importação, fork separado, vínculo, primeiro envio, avisos MCP e retomada em Trabalho. Confere também os controles gravados, a visibilidade dos alvos e os visores 6, 5, 20 e 5. Zero solicitações HTTP(S) ou WS(S).
- Os rótulos foram comparados com [a janela](../app/index.html), [as opções de projeto e Trabalho](../app/workspace.js) e [os diálogos GitHub](../app/github.js). O Electron usou perfil descartável e janela fora da tela. As cenas são fictícias. Sem conta, Git, conexão MCP, servidor ou publicação reais. Sem suíte global ou instalação.

## Repositórios GitHub 014

A revisão 014 passa a 48 suítes (9 Bronze, 37 Prata e 2 Ouro). As contagens das revisões anteriores são históricas.

Windows, fonte 060fba8 com alterações locais da 013 e da 014, Node 24.18.0 e Git 2.55.0.windows.3. Em 19/12/2026 passaram 33 testes focados, sem falhas, pulos ou cancelamentos. Os dois comandos abaixo usam Git local. Os ambientes temporários ficaram dentro do checkout. As chamadas externas foram substituídas. A janela é real e os perfis são descartáveis. Sem instalação, opt-ins, replay ou execução global.

```powershell
$env:TEMP=(Resolve-Path .reversa).Path
$env:TMP=$env:TEMP
$env:GIT_CONFIG_NOSYSTEM='1'
$env:GIT_CONFIG_GLOBAL='NUL'
$env:GIT_ALLOW_PROTOCOL='file'
node --test --test-concurrency=1 test/github-first.test.cjs test/github-releases-ui.test.cjs test/github-repositories.test.cjs test/github-window.test.cjs
node --test --test-concurrency=1 --test-name-pattern='GitHub do projeto prepara|escolhe a conta GitHub|recupera somente o código do login GitHub|envia o commit e a branch escolhidos' test/contracts.test.cjs test/desktop.test.cjs
```

A primeira chamada cobriu 29 testes. A segunda cobriu quatro regressões, inclusive o envio aprovado para um Git descartável. O laboratório redireciona o clone para arquivo local e verifica o helper da conta separadamente, sem autenticação real. A prova de perda de resposta reinicia o serviço e verifica que o POST não se repete. Não certifica disponibilidade, tempos ou permissões reais do GitHub.

## Observação MCP 013

O inventário continua com 46 arquivos. A revisão reaproveita as três suítes que já exercitam estas fronteiras. Rodar os casos novos com `node --test --test-concurrency=1 --test-name-pattern="MCP 013|Windows routes calculator" test/mcp.test.cjs test/session-recovery.test.cjs test/desktop.test.cjs`. O teste separado de instalação e registro do cliente fica fora desta revisão.

| Camada e suíte | Caso mantido | Risco específico |
|---|---|---|
| Prata · mcp | Cliente stdio | Duas perguntas distintas podem parecer iguais. Mede duplicatas, privacidade e leituras enquanto nada muda. |
| Prata · mcp | Resultados de trabalho | Eventos de etapa, espera e pausa não podem virar resultado. Confere as três categorias finais e o número de requisições. |
| Prata · mcp | Queda do GET | Reabrir o transporte pode perder a pergunta. Compara sessão, versão e URI inclusive numa nova ponte. |
| Prata · mcp | Mesmo nome | Troca de projeto, rascunho ou sessão homônima não pode herdar uma inscrição. |
| Prata · mcp | Desinscrição e revogação | Remover uma inscrição não cancela a outra. Revogar durante a entrega bloqueia o envio pendente. |
| Prata · mcp | POST legado | As ferramentas anteriores continuam acessíveis sem habilitar recursos por sessão inválida. Exercita clientes simultâneos. |
| Prata · mcp | Perda do processo | Um subprocesso Node descartável encerra a conexão durante o turno. O sinal passa por JsonRpc, Sessions e a ponte real, sem executor de IA. |
| Prata · mcp | Calculadora Windows existente | Ampliado para validar o encaminhamento real do desktop ao cliente após resposta explícita, sem registrar ou instalar cliente. |
| Prata · session-recovery | Estado recuperado | Distingue perda persistida de pergunta, aprovação, pausa ou resultado gravado antes de idle. |
| Ouro · desktop | Trabalho, navegação e retomada | Ampliado o percurso existente. Janela real com eventos simulados distingue falha e interrupção, mantém a etapa e conta ações antes do clique. |

## Ouro

| Suíte | Risco e comportamento observado | Fronteira e plataforma | Decisão e motivo |
|---|---|---|---|
| [github-window.test.cjs](github-window.test.cjs) | Vínculo, escolha, pasta ocupada, cancelamento, homônimo, criação e reuso de fork. | W, Electron e Playwright, perfil isolado, Git local e API simulada. | Manter. Confere cliques, abertura e remotos no disco. |
| [desktop.test.cjs](desktop.test.cjs) | Abertura, escolha de modelo, formulários, permissões, arquivos, filas, retomada, GitHub e atualização podem divergir entre abas ou enviar duas vezes. | W, Electron e Playwright reais, perfis temporários, FS e Git local. Eventos de sessão, logins, catálogos, APIs, SSH e Compose de laboratório. | **Corrigir** as pré-condições e separar seletor de documentos. Manter a janela, que observa foco, cliques, reinício e ação de destino. Quatro casos são opt-in. |

**Replay independente** · [test-tour-desktop.cjs](../scripts/test-tour-desktop.cjs) · **Manter**. Electron fora da tela, perfil próprio, Chromium, teclado e geometria reais. Intercepta HTTP(S) e WS(S), recusa nova janela e exige zero solicitações. Confere os cartões, o circuito com 2, 4 e 7 agentes, capítulos, retorno, movimento reduzido, foco e rolagem a 200%. Os valores 6, 5, 20 e 5 aparecem nas cenas de erro, correção, percentual e remoto. São cenas gravadas. Não há aplicação de correção, cálculo de negócio, túnel ou servidor real.

### Tutorial da candidata 0.2.3

No Windows, rode `node --test test/tutorial.test.cjs test/tour-machine.test.cjs` e o [replay independente](../scripts/test-tour-desktop.cjs) pela fonte, como indicado acima. O primeiro comando confere a estrutura. O segundo abre a interface isolada no Electron e lê os controles já renderizados no Shadow DOM. Confira a [comparação com o checkout e os resultados da 012](../_reversa_sdd/adendo-0.2.3.md#tutorial-interativo).

| Risco | O que o replay verifica |
|---|---|
| Cadastro desatualizado | Ordem dos provedores, conta fictícia conectada, alertas visíveis antes dos campos, chaves vazias e privadas, duas preferências auxiliares e GitHub. |
| Modelo no lugar errado | Conta e modelo juntos na Casa de máquinas. Nome e ID do Google, tag local, níveis, aprovações e ações por conexão. |
| Permissão ou documentação incoerente | Edição marcada na criação, abertura sem consentimento sobreposto, escopo limitado já salvo, busca e atalhos de documentação completa e ausência do bloqueio depois da revisão. |
| Confusão entre atualizações | Barra do aplicativo só na oferta simulada. A escolha do executor e a confirmação do servidor ficam no percurso de entrega. |
| Destaque cortado ou popup fora da área útil | Nos dois níveis de zoom, mede alvo, contorno, legenda e largura dos painéis. Aguarda o resultado dos quatro popups e confere a origem e o visor. Os casos específicos de movimento e teclado permanecem separados. |

O catálogo gravado é fictício. A verificação cobre exemplos de opções e estados visíveis. Não abre os menus nativos do sistema, autentica contas, lê chaves, executa comandos de projeto nem instala atualizações. A inspeção visual é amostral e complementa as asserções de geometria.

### Casos de janela que decidem a confiança

| Cenário | O que precisa acontecer | Limite da prova |
|---|---|---|
| Atualização com Compose | Pasta limpa, falha de SSH, recusa de adaptador, aceite, teste, backup, restauração e transferência. Após perder a resposta de ativação, reabrir e consultar, sem repetir a escrita. Verificar serviço e retorno. | Git e sequência da UI reais. Respostas do adaptador e teste Compose injetados. |
| Atualização manual | Comprovante exige SHA e caixa marcada. Atestar etapas e retorno, com apenas a transferência na lista de operações simuladas. | O formulário não comprova a veracidade do atestado. |
| Política nova nas duas rotas | Antes do clique, Git limpo, sem política nem regra prévia. A abertura libera a edição e preserva o commit e o status. Revisar e aprovar o plano. Parar no primeiro teste oferecido. | Electron e Git reais. Destino e consultas simulados. Zero operações e nenhuma referência entregue. Os dois fluxos completos com regra anterior ficam separados. |
| Alterações reais | Arquivo adjacente, modificação rastreada ou política anterior não rastreada bloqueiam antes da aprovação. A janela indica o caminho da política anterior. | A recusa versionada intacta continua em vigor e permite revisar o commit limpo. |
| Seletor e documentos | Sem cadastro, oferecer Antigravity e Ollama, manter conta e modelo vazios e impedir salvar. Em outro teste, navegar entre dois arquivos homônimos, preservar texto inválido e mostrar diagrama válido. | Disponibilidade da opção não confirma login nem serviço. A separação evita que falha de seletor oculte a navegação. |
| Quatro abas | Recusa persistida sobrevive à abertura e a Fechar. Salvar duas vezes envia uma resposta, limitada a `oficina/**`. A pergunta seguinte retém seleção e rascunho. A tarefa P0 abre o corretor para `BUG-0003`. | Ponte de sessão instrumentada. Verifica o pedido recebido pela ponte, sem executar o corretor. |
| Decisões e recuperação | Ajuda não envia, cancelamento descarta o retorno atrasado, arquivar não aprova, reabrir não repete mensagem confirmada. Conta divergente não libera o pedido. | O provedor é substituído. Os testes de Prata validam também a autorização no serviço. |

### Abertura com Git

Para isolar a revisão sem envio, use o filtro completo. Os oito casos com ` · Git · ` não iniciam as etapas operacionais. Confira o [diagnóstico e os limites](../_reversa_sdd/adendo-0.2.3.md#abertura-de-projetos-com-git).

```powershell
node --test --test-concurrency=1 --test-reporter=tap test/edit-policy.test.cjs
node --test --test-concurrency=1 --test-reporter=tap --test-name-pattern='^Ambiente e produção · atualização .* · Git · ' test/desktop.test.cjs
```

**Retrospectiva da correção em Linux.** A confirmação recebida do ambiente separado registrou **56 aprovados e um teste específico do Windows pulado**. Foram usados Node 24.24.0, Git 2.56.1 real e diretório temporário isolado nas provas focadas de [edit-policy](edit-policy.test.cjs), [edit-policy-ui](edit-policy-ui.test.cjs) e [updates](updates.test.cjs). O caso exclusivo do Windows verifica o diálogo nativo para chave protegida. Não houve execução gráfica no Linux. O resultado é independente do replay Windows e da contagem da auditoria 011.

## Prata

| Suíte | Risco e comportamento observado | Fronteira e plataforma | Decisão e motivo |
|---|---|---|---|
| [account-login.test.cjs](account-login.test.cjs) | Callback, identidade, expiração e disputa entre logins. | N, FS, perfis locais e cliente falso. | Manter. Um retorno de A não pode liberar B. |
| [answer-help.test.cjs](answer-help.test.cjs) | Só a pergunta ativa e o rascunho chegam ao auxiliar. Cancelar preserva a sessão. | N, FS, Sessions e diretórios reais, consulta simulada. | Manter. Isola a expiração e a limpeza do temporário próprio. |
| [anthropic.test.cjs](anthropic.test.cjs) | Claude exige chave protegida, modelo exato, histórico cifrado e aprovação por escrita ou teste. | N, Git, teste Node descartável, API e cofre simulados, inclusive Linux. | Manter. Detecta troca de conta, chave exposta, aprovação tardia e retomada indevida. |
| [antigravity.test.cjs](antigravity.test.cjs) | ACP deve confirmar modelo e esforço no início e na retomada. Mudança durante o turno cancela o envio ou o resultado. | N, VM, cliente falso e subprocesso STDIO com servidor de ensaio. | Manter. T013 exige correspondência exata mesmo com catálogo disponível. Sem prova de cota. |
| [app-update.test.cjs](app-update.test.cjs) | Origem, versão, consentimento, tamanho, hashes, cópia, reabertura e recuperação do app. | FS, W/L sim., dados sintéticos, DOM e IPC simulados com handlers reais. Lançador injetado. | Corrigir. Verificar também digest contraditório e ausência de marcador fora do preparo. Não executa instalador. |
| [build-desktop.test.cjs](build-desktop.test.cjs) | Piso de espaço, destinos, preservação de arquivos alheios e proveniência. | FS, empacotador e verificador injetados. W/L sim., um caso L nativo. | Manter. Exercita entrega atômica e recusa de sobrescrita sem gerar binário real. |
| [build-space.test.cjs](build-space.test.cjs) | Mede o ancestral existente e calcula déficit por destino sem duplicar a margem. | N, FS, leitura de espaço controlada. | Manter. O limite exato e o segundo destino escapam a um teste de caminho feliz. |
| [contracts.test.cjs](contracts.test.cjs) | Integra varredura, regras de escrita, Store, sessão, receitas, revisão e transporte Git. | FS, junções, Git local, shell, motor em pasta de ensaio, provedores simulados. Alternativa de arquivos só W. | Consolidar na próxima divisão por domínio. Preservar agora os cruzamentos de módulos e as falhas de persistência. |
| [delivery-receipt.test.cjs](delivery-receipt.test.cjs) | Salvar a intenção antes do envio e preservar confirmação remota se o registro local falhar. | N, Store, FS e falhas de envio injetadas. | Manter. Diferencia envio incerto de recibo perdido. |
| [delivery-space.test.cjs](delivery-space.test.cjs) | Bloqueia preparo, subida e teste quando a medição é insuficiente ou inconclusiva. | VM, FS, comandos Docker e WSL simulados. | Manter. Prova onde a regra de espaço é chamada. |
| [deploy.test.cjs](deploy.test.cjs) | Prepara receita sem substituir a existente e distingue revisão de aplicação. | N, Git, FS e links, destino e execução simulados. | Manter. Detecta mudança de destino e executor sem autorização ou hash. |
| [docker-trials.test.cjs](docker-trials.test.cjs) | Limpeza de containers e imagens exige proprietário, cliente encerrado, contexto e daemon locais. | VM, FS, execução e inventário Docker falsos. | Manter. Imagem compartilhada, importada ou sem identificação tem de sobreviver. |
| [edit-policy-ui.test.cjs](edit-policy-ui.test.cjs) | Formulário e clique deliberado pedem permissão. Varredura e restauração não concedem acesso. | VM, trechos do renderer e da ponte com DOM e IPC simulados. | Manter. Verifica origem e concorrência do evento antes do disco. |
| [edit-policy.test.cjs](edit-policy.test.cjs) | Decisão explícita, ausência no disco, índice e HEAD, worktrees, repetição, falhas e concorrência. | Git local, FS, junções, links e gravador reais em pasta temporária. | Manter. Conferir recusas, bytes do exclude, regra exata, reversão e visibilidade de outros arquivos. |
| [executor.test.cjs](executor.test.cjs) | Modelo sem fallback no início, esforço no turno e retomada da conversa correta. | N, App Server simulado. Seleção de pacote W/L sim. e CLI local com `--version` em plataforma compatível. | Corrigir. Conferir o payload de abertura e o ID na retomada, além da velocidade e do revisor. |
| [feature-reviews.test.cjs](feature-reviews.test.cjs) | Exige documentação completa, tarefa correta e conteúdo estável até a confirmação. | FS, links, impressão digital real sobre SDD sintética, interface simulada. | Manter. Um backup não supre contrato ausente nem justifica aceitar conteúdo trocado. |
| [git-hygiene.test.cjs](git-hygiene.test.cjs) | Recusa árvore com arquivos privados, gerados ou grandes demais. | N, analisador real de listagem Git sintética. | Manter. Exercita classificação e limite em bytes. Não varre segredos do repositório. |
| [github-repositories.test.cjs](github-repositories.test.cjs) | Raiz, conta, URL, divergência, clone privado ou público e idempotência do fork. | N, Git real, FS e respostas simuladas em [github-lab.cjs](github-lab.cjs). | Manter. Confere configuração, histórico, objetos e reentrada. |
| [github-first.test.cjs](github-first.test.cjs) | Confere proprietário, visibilidade, Actions, revisão e autorização única. | N, serviço real, API e transporte injetados. | Manter. Recusa mudança entre revisão e clique, inclusive após um 404. |
| [github-releases-ui.test.cjs](github-releases-ui.test.cjs) | Só oferece Releases de repositório verificado e abre o link após clique. | VM, DOM, navegador e API simulados. | Manter. Leitura não deve acionar publicação. |
| [local-production.test.cjs](local-production.test.cjs) | Separa dados, valida revisão, porta e origem do túnel e preserva preparo alheio. | Git, FS, HTTP em loopback real. Cloudflare e ambiente remoto simulados. | Manter. A prova local detecta troca de conteúdo e disputa de porta sem exposição pública. |
| [managed-artifacts.test.cjs](managed-artifacts.test.cjs) | Exige manifesto íntegro, diretório próprio e inatividade antes do descarte. | FS, processos e sonda nativos, links e injeção de disputas. | Manter. Arquivo extra, PID vivo, caminho redirecionado ou dúvida impedem a remoção. |
| [mcp.test.cjs](mcp.test.cjs) | Escopo, autenticação, aprovação nativa e continuidade da solicitação. | N, HTTP local, STDIO, tokens fictícios. Caso Electron só W. | Manter. Cliente perdido ou consentimento fechado não inicia trabalho. A [revisão posterior à 0.2.3](#observação-mcp-013) cobre inscrição e reconexão. |
| [native-interactions.test.cjs](native-interactions.test.cjs) | Interpreta perguntas, preenche revisões e confere anexo, destinatário e resposta literal. | N, FS, protocolo real e sessão de laboratório. | Manter. Liga o texto interpretado à gravação e ao encaminhamento. |
| [ollama.test.cjs](ollama.test.cjs) | Restringe modelo local, capacidades, resposta completa, aprovação e retomada. | N, Git, teste Node local, HTTP e App Server simulados por padrão. | Manter. Recusa alias remoto e mistura de provedores. Serviço real é opt-in. |
| [openrouter.test.cjs](openrouter.test.cjs) | Vincula conta, modelo e cofre a cada função, sem lista de alternativas ou fallback. | N, VM, API, catálogo e cofre W/L simulados. | Corrigir. Uma ferramenta de outro modelo deve ser recusada em uma chamada mesmo que outra conta exista. |
| [progress.test.cjs](progress.test.cjs) | A rodada atual determina avanço e estimativa. Espera e entrega encerram a projeção. | N, relógio e eventos controlados, projeção real. | Manter. Impede herdar plano ou anunciar 100% por arredondamento. |
| [project-base.test.cjs](project-base.test.cjs) | Escolhe a base, respeita cancelamento e preserva configurações ao reabrir. | FS, Store nativo, perfis e escolhas W/L sim. | Manter. Distingue seleção de pasta da classificação na lateral. |
| [python-runtime.test.cjs](python-runtime.test.cjs) | Prioriza Python registrado sem substituir o ambiente escolhido. | W, FS, executáveis vazios e registro simulado. | Manter. Prova seleção de caminho, sem executar Python. |
| [release-private.test.cjs](release-private.test.cjs) | Exige revisão e tag exatas e reconcilia resposta perdida sem substituir anexo. | N, funções reais com API, publicação e ativos simulados. | Manter. A política privada tem riscos próprios. Não atesta release pública. |
| [resume.test.cjs](resume.test.cjs) | Recupera a área pendente e rejeita orientação de pausa antiga. | N, parser e Sessions com histórico sintético. | Manter. Escolher o texto da retomada precede reconciliar o histórico externo. |
| [reversa-guidance.test.cjs](reversa-guidance.test.cjs) | Escopo de Scout e Revisor limita o contexto do classificador e do rascunho. | N, guia real, eventos e consulta simulados. | Manter. Confere exclusão de texto livre e de referências de outra etapa. |
| [sdd-map.test.cjs](sdd-map.test.cjs) | Cruza nível declarado, cobertura, perguntas, busca e destino por caminho. | N, FS, acervo de exemplo e leitores reais. | Manter. Um índice ou mini-site não prova cobertura. Não é a barreira de criação de função. |
| [session-recovery.test.cjs](session-recovery.test.cjs) | Confere perfil, pasta, turno, texto, aprovação e comprovante antes de reenviar. | FS, Store real, leitura de histórico e executor simulados. | Manter. Protege contra duplicação após queda e corrida entre conferência e envio. |
| [storage.test.cjs](storage.test.cjs) | Restringe limpeza automática ao cache HTTP validado e protege a última cópia completa. | FS, links, ZIP e checksum sintéticos, cache e Lixeira simulados. | Manter. Atividade, origem incerta e troca após confirmação devem bloquear. |
| [updates.test.cjs](updates.test.cjs) | Receita do commit, aprovação, operação incerta, atestados e retorno verificado. | N, Git real, SSH e adaptador simulados. Diálogo de chave só W com processo falso. | Corrigir. Testar também arquivo novo não rastreado e recuperação do plano, sem confundir exemplos JSON com execução. |
| [work-manager.test.cjs](work-manager.test.cjs) | Relaciona fila, decisão, entrega parcial e histórico ao trabalho proprietário. | N, gestor, registros e sessões com eventos sintéticos. | Manter. Restauração e itens pulados não autorizam iniciar nem concluir tarefa. |

## Bronze

| Suíte | Risco e comportamento observado | Fronteira e plataforma | Decisão e motivo |
|---|---|---|---|
| [bronze.test.cjs](bronze.test.cjs) | Reconstrói a última mensagem final, separa comentário, preserva origem e descarta evento alheio. | N, TurnMessages, adaptador e eventos falsos. | Manter. A captura pode duplicar a resposta antes da interpretação. |
| [gold.test.cjs](gold.test.cjs) | Valida apresentação, dependência entre escolhas, numeração, ambiguidade e ações proibidas. | N, interpretador e controles em memória. | Manter. Dois rótulos equivalentes ou um atalho inventado não devem virar ação. |
| [interpreter.test.cjs](interpreter.test.cjs) | Distingue texto final, aprovação nativa, plano e sugestão assíncrona expirada. | N, Sessions e observador falso. | Manter. Protege precedência e validade temporal. |
| [medallion.test.cjs](medallion.test.cjs) | Captura imutável, restauração, protocolo nativo e falha de interpretação. | N, composição real das regras em memória. | Manter. Rejeita o controle inteiro com IDs repetidos e preserva a pergunta original. Não valida o mapa de arquivos. |
| [project-list.test.cjs](project-list.test.cjs) | Distingue pastas, grupos, caminhos semelhantes, ocultação e ramo arquivado. | N, listas e caminhos sintéticos. | Manter. Um prefixo comum não permite abrir outro projeto. |
| [requests.test.cjs](requests.test.cjs) | Extrai valores literais, condições, tabelas de migração e alternativas de preço. | N, enunciados sintéticos e parser real. | Manter. A sugestão do agente não é resposta da pessoa. |
| [silver.test.cjs](silver.test.cjs) | Classifica intenção, momento da autorização e escopo do formulário. | N, perguntas e histórico controlados. | Manter. Separa autorização futura de decisão ativa e recusa formulário truncado. |
| [tour-machine.test.cjs](tour-machine.test.cjs) | Confere sequência das cenas da Casa de máquinas, marcador e referências ao circuito. | N, VM da fita e busca textual no código. | Consolidar a checagem de sintaxe na próxima revisão do roteiro. Manter sequência e privacidade. Expressões regulares não provam renderização. |
| [tutorial.test.cjs](tutorial.test.cjs) | Confere alvos, capítulos, destinos e ausência de superfícies externas nas cenas. | N, VM da fita e inspeção textual do HTML e JS. | Manter. Localiza cena malformada antes do replay. Não garante isolamento em execução. |

## Inspeção dos casos críticos

| Caso | Estímulo e observação | Interpretação |
|---|---|---|
| Codex | O cliente recebe `thread/start` com o modelo escolhido e `allowProviderModelFallback: false`, depois `turn/start` e `thread/resume` com a mesma conversa. | O teste inspeciona o pedido de abertura e o vínculo da retomada. O servidor simulado não confirma qual modelo executaria uma inferência. |
| Antigravity | O ACP devolve seleção vazia, ambígua ou divergente, inclusive ao carregar uma conversa. Uma troca durante o turno deve gerar `session/cancel` e não pode gerar segundo prompt. | O catálogo sozinho não autoriza envio. T013 substitui T012. |
| Claude e OpenRouter | Chave fictícia, cofre indisponível, backend Linux em texto simples, erro com eco de segredo e conta A indisponível com B cadastrada. | Exigir recusa e ausência de segredo nos canais observados. O ensaio não verifica o chaveiro real nem varre o disco inteiro. |
| OpenRouter com ferramentas | A API de laboratório devolve uma chamada válida com outro ID de modelo. Exigir rejeição, uma única requisição, conta original, fallback desativado e nenhum campo `models`. Repetir o formato com o ID correto. | A resposta válida distingue a proteção de modelo de um erro genérico de formato. A ajuda usa outra função. |
| Ollama | A consulta auxiliar recebe tag diferente, resposta incompleta ou sinal remoto. A tarefa passa por início e retomada no App Server falso com provedor local e fallback desativado. | Testa as duas fronteiras. O modelo real exige opt-in. |
| Verificador Node | Claude e Ollama encontram um teste versionado em repositório temporário. Alterar teste, commit, turno ou aprovação deve impedir execução indevida. | Os dois drivers podem divergir mesmo usando o mesmo verificador. Não basta testar o arquivo isolado. |
| Entrega e retomada | Falha antes de salvar intenção deve produzir zero escritas. Perda de resposta depois da escrita deve manter o total em uma. História incompleta, pasta divergente ou texto diferente não reconciliam um turno. | Os recibos de entrega e de sessão usam identidades distintas. Uma mensagem de sucesso no painel não os substitui. |
| MCP e calculadora | A fixture já devolve 6 para 2 + 3. A janela confere encaminhamento ao registrador, preservação do contexto, ajuda limitada, aprovação local e estado correlacionado. Interromper o consentimento gera zero notificações. | O valor 6 só caracteriza o exemplo. O teste não demonstra conserto da soma, implementação de porcentagem ou documentação gerada pelo motor. |
| Limite de limpeza | Cache com banco ou junção fica protegido. Corromper o ZIP mais recente impede descartar o anterior. Arquivo estranho, alteração durante a sonda e dono divergente preservam o preparo. Sem recibo, o Docker falso sequer recebe consulta. | Os testes observam arquivos sentinela e chamadas de remoção. Uma lista vazia de candidatos, sozinha, não provaria preservação. |
| Atualizador | Rejeitar truncamento, conteúdo de mesmo tamanho com hash errado, digest divergente e alteração após download. Duplo clique e atividade durante preparo e salvamento permitem um download. Pasta alheia deve ficar sem marcador. | Os bytes e as leituras são reais. O lançamento é substituído. A prova não atesta instalação nem assinatura do editor. |

## Sobreposições revisadas

- **Roteiro, circuito e replay.** `tutorial` percorre os alvos de todos os quadros. `tour-machine` exige a sequência até Tarefas e uma conta fictícia. Os dois procuram padrões no código. Só o replay mede a posição do destaque, o agente ativo, as conexões, o foco e o retorno. A janela principal ainda verifica a Casa de máquinas com eventos de sessão. A proposta de consolidação é retirar a dependência de grafia quando houver prova equivalente de compartilhamento do circuito.
- **Captura e decisões.** Um item final repetido em `bronze` é deduplicado por origem. `medallion` verifica a cópia imutável depois de serializar e recuperar. Em `silver`, “INICIAR” futuro e imediato têm intenções diferentes. `requests` preserva as alternativas e `gold` veta rótulos ambíguos. Em `interpreter`, o retorno atrasado do observador expira. `native-interactions` confere o protocolo e `desktop` inspeciona o clique e a quantidade de envios. Repetir a mesma palavra nesses casos exercita defeitos diferentes.
- **Contas e retomada.** `account-login` confere a identidade no callback. `executor` inspeciona argumentos no protocolo. `resume` seleciona a orientação e `session-recovery` confronta o último turno. A janela reabre com a conta da tarefa e rejeita outra identidade. Em Claude e OpenRouter, desvincular A com B disponível não autoriza trocar de conta. A consulta auxiliar e a ferramenta de tarefa percorrem caminhos próprios.
- **Limpeza.** `build-space` mede o déficit. `delivery-space` exige a consulta antes de cada comando. `docker-trials` analisa os IDs do ensaio. `managed-artifacts` testa posse, uso e troca de diretório. `build-desktop` conserva um preparo com item desconhecido. `storage` distingue cache, backup e arquivo de projeto. Nenhum desses resultados autoriza limpeza ampla.
- **Entrega e atualização.** Os exemplos de [contratos sintéticos](contratos-sinteticos.md) passam pelo parser de `updates`. O caso só compara os métodos de teste e ativação. Outras provas usam Git real, perdem respostas e contam escritas. `contracts` verifica o destino e o commit testado, `deploy` prepara a receita, `delivery-receipt` reconcilia o resultado e `desktop` cobra os aceites. A atualização do próprio app tem seus hashes e recuperação em `app-update`. A publicação privada usa outra API em `release-private`.

Nenhum arquivo foi descartado. **Consolidar** indica trabalho futuro com preservação dos casos distintos. **Lacunas** incluem Windows limpo, UI e cofre nativos Linux, abertura de AppImage, serviço SSH, Docker, túnel público, login e consumo reais. O ambiente simulado não fecha essas lacunas.

## Credenciais, alvo e opt-in

Na execução padrão, deixe as variáveis abaixo ausentes, sem credenciais reais nem perfil de produção. Use diretórios descartáveis. Git entre fixtures locais, HTTP de loopback, STDIO e processos de teste são reais. Os transportes de provedores, a publicação, os serviços remotos e o Docker são substituídos nos casos padrão. Os cofres simulados validam recusas e fluxo de segredo, sem atestar a proteção do sistema operacional.

| Variável | Alcance e condição |
|---|---|
| `REVERSASHIP_TEST_INSTALLED_EXE` | Troca a fonte pelo executável indicado em `windowFor`. Não redireciona o replay nem toda a suíte. |
| `REVERSASHIP_TOUR_APP_DIR` | Troca a origem do HTML do replay. Continua usando o Electron do laboratório. |
| `REVERSASHIP_TEST_STOP=1` | Abre catálogo, interrompe e arquiva usando conta de laboratório. `REVERSASHIP_TEST_MODEL` indica o modelo para esse caso. |
| `REVERSASHIP_TEST_LIVE_CODEX=1` | Documenta e retoma uma sessão real pelo app. Exige autorização e conta de teste. |
| `REVERSASHIP_TEST_REVIEW_FIXTURE` | Um caminho não vazio habilita a revisão real de uma cópia de documentação. |
| `REVERSASHIP_TEST_ASSIST` | Junto com a fixture de revisão, valor não vazio habilita também ajuda real. |
| `RS_OLLAMA_SMOKE` | Um nome de modelo não vazio habilita serviço local e geração reais. |

Para condições por presença, até `0` pode ativar o caso. Um opt-in pode consumir cota. Exija autorização específica e nunca use dados de produção. Os callbacks simulados não autorizam inferências sobre disponibilidade, custo ou titularidade.
