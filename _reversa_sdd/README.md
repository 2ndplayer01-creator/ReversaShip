# Documentação do ReversaShip

## ReversaShip 0.2.4 · 19/12/2026

**Entrega 016** · Em **Ambiente e produção → Guia da Vercel**, consulte o repositório GitHub e a branch local e veja como importar o projeto na Vercel. O guia abre somente quando solicitado. As [notas da 0.2.4](../CHANGELOG.md#024) registram o que foi validado nesta entrega.

O manifesto indica 0.2.4. Esta revisão cobre [observação MCP](../CHANGELOG.md#024), [vínculo, clone e fork no GitHub](../CHANGELOG.md#024) e [tutorial](../CHANGELOG.md#024). Os cinco módulos permanecem na mesma saída de nível completo. As notas datadas preservam o escopo de cada verificação anterior.

Consulte [regras vigentes](domain.md), [cobertura por arquivo](traceability/code-spec-matrix.md), [impacto](traceability/spec-impact-matrix.md), [confiança](confidence-report.md) e [validações pendentes](gaps.md). O estado inicial do motor ainda registra cinco fases pendentes. O mapa pode indicar cobertura parcial mesmo quando a inspeção de arquivos passa.

**Ao abrir um projeto**, a escolha manual usa o caminho exato. No Linux, a validação da base inicial e a do formulário são distintas. O teste isolado indica uma possível divergência nos caminhos. A [revisão geral](gaps.md) ainda precisa conferir a janela no Linux. A revisão de documentação para Criar uma função vale apenas para a tarefa confirmada, conforme [R05](trabalho/requirements.md).

## Observação MCP 013

**Notas da correção local posterior à 0.2.3 · 19/12/2026.** Base `060fba8` com diff local. Sem nova tag, publicação, instalação ou migração de perfil. Naquele momento, o manifesto ainda indicava 0.2.3.

- **Perguntas e resultados.** O cliente que escolhe uma tarefa iniciada e se inscreve recebe avisos de pergunta pendente, conclusão, falha e interrupção inesperada. Uma espera por decisão, pausa, cancelamento solicitado ou saída do observador não identifica perda da execução. As oito ferramentas e as confirmações nativas permanecem disponíveis. Veja [como acompanhar uma tarefa](../mcp-local.md#acompanhar-uma-tarefa-por-avisos) e o [papel do operador](../docs-mcp-operador.md#observação-de-trabalho-iniciado).
- **Trabalho.** Em perda comprovada de execução local, a aba distingue **Interrompida** de **Falhou**, mostra a etapa ou indica que ela não foi registrada. Confira o ponto salvo antes de escolher **Retomar trabalho**. Se surgir uma revisão protegida, siga a conferência do pedido ou recibo. A observação não responde, aprova ou inicia nada.
- **Identidade.** O recurso identifica projeto, tarefa e sessão nativa. A inscrição pertence à sessão MCP. Na reabertura do canal de eventos o servidor reconcilia a mudança elegível. Em uma nova ponte, inscreva-se explicitamente na mesma URI e compare a versão com a última observada. Vínculo inválido, ambíguo ou expirado exige nova seleção. Após reiniciar o servidor, a URI antiga não é recuperável.
- **Limites.** O SDK 1.32.3 recusou reutilizar um transporte sem sessão. Na prova sem reconciliação recebeu os eventos 1 e 3, perdendo o 2 emitido durante a queda. O produto usa Streamable HTTP com sessão no loopback e ponte stdio. O servidor admite até 32 sessões, oito canais de eventos simultâneos, 64 inscrições por sessão e 64 itens por página. Após 60 segundos sem conexão nem requisição ativa, a sessão pode expirar. A fila retém até 64 referências por inscrição e prioriza o estado mais recente em sobrecarga. Não há recibo de leitura, histórico durável de avisos ou garantia de entrega única após falha de rede. A autorização local é por projeto. Não se atesta a identidade pessoal de clientes que compartilham uma credencial.

### Validação Windows da 013

Em Windows com Node 24.18.0, a [matriz Medallion](../test/MEDALLION.md#observação-mcp-013) e o disco mantiveram os mesmos 46 arquivos sem repetição. O comando `node --test --test-concurrency=1 --test-reporter=spec --test-skip-pattern="owner confirms one project" test/*.test.cjs`, com Git limitado a file, registrou **478 aprovações, zero falhas e seis casos pulados** em 484 resultados. Ficaram desativados quatro casos opcionais da janela, Ollama real e o caso exclusivo de Linux. O filtro excluiu separadamente o teste de instalação e registro do cliente. O replay em Electron percorreu 84 passos a 100% e 200% sem rede. A rodada ampla acompanhou ajustes de revisão. A repetição focada final passou nos 19 casos e não se soma à contagem ampla.

Os [testes de transporte](../test/mcp.test.cjs) exercitaram clientes SDK, servidor HTTP e ponte stdio reais, inclusive o encaminhamento do desktop. Uma queda do GET preservou a sessão e recuperou uma pergunta surgida no intervalo. Um ensaio separado recebeu HTTP 404 após 62,5 segundos de desconexão. A revogação durante o envio revelou uma corrida corrigida antes da validação final. A saída deliberada de um subprocesso Node de laboratório simulou a perda inesperada do executor. A [janela real](../test/desktop.test.cjs) usou eventos de teste para conferir a etapa, a navegação e a ausência de ações até o clique. Contas, autorizações, projetos e executores eram de teste. Não houve inferência paga ou verificação de clientes externos.

A SDD continua única, de nível completo e com cinco módulos. Retomada local em `_reversa_forward/013-notificacoes-mcp/`, com ações, progresso, impacto, vigilância e resultado Windows. A 002 permanece pausada. As notas da 0.2.3 abaixo registram a revisão anterior.

## Candidata local 0.2.3 · 19/12/2026

Consulte o [tutorial de 84 passos e a validação em dois níveis de zoom](adendo-0.2.3.md#tutorial-interativo). Comece pela [auditoria Medallion](adendo-0.2.3.md#auditoria-medallion), pelo [inventário das 46 suítes e do replay](../test/MEDALLION.md) e pelas [provas de sensibilidade](adendo-0.2.3.md#controles-negativos). Consulte a [validação final no Windows](adendo-0.2.3.md#validação-final-no-windows) e o [ponto de retomada no Linux](adendo-0.2.3.md#retomada-da-candidata).

**Abertura com Git · bug #3 encerrado em 19/12/2026.** A [regra aprovada](addenda/bug-BUG-20261219-OMHD-v001.md#regra-de-abertura) complementa a decisão 001. Consulte a [decisão sobre a abertura com Git](adendo-0.2.3.md#abertura-de-projetos-com-git), os [testes focados](../test/MEDALLION.md#abertura-com-git) e a [implementação](../desktop/edit-policy-git.cjs). No Windows, passaram 22 testes de edição, 8 de janela e 7 de contratos. Os 20 controles negativos detectaram as falhas induzidas. Em Linux, a [confirmação separada](adendo-0.2.3.md#abertura-de-projetos-com-git) registrou 56 aprovações e um caso exclusivo do Windows pulado, sem interface gráfica.

Consulte as [notas da candidata e a matriz de evidências](adendo-0.2.3.md). O comparativo usa a T013 para Google. Os resultados anteriores abaixo continuam como histórico. Os caminhos de laboratório em `.reversa/` e os registros de trabalho em `_reversa_forward/` são referências locais, fora da distribuição.

## Google Antigravity · 19/12/2026

A [decisão vigente de Eric na T013](addenda/p2-antigravity.md) substitui a T012 e as condições anteriores sobre conta e cobrança Google. O Antigravity gerencia a conta ativa e a cota. O ReversaShip exige confirmação do modelo exato pelo ACP antes do envio e na retomada, sem substituição automática. As demais contas mantêm seus seletores. Validação em Windows com 63 testes locais aprovados e Google simulado. A homologação ao vivo requer uso autorizado.

## Conexões de IA · P2 · 18/12/2026

Consulte o [comparativo dos cinco executores](addenda/010-comparativo.md) e os detalhes de [Claude](addenda/007-claude-api.md), [OpenRouter](addenda/008-openrouter.md), [Ollama](addenda/009-ollama.md) e [Google Antigravity](addenda/p2-antigravity.md). A fila 007 a 010 substitui as conclusões anteriores sobre disponibilidade na 006. A documentação permanece única. A inspeção atual reconhece os backups Markdown do Reversa.

## Histórico da validação integrada anterior à fila 007 a 010

Checkout Windows em `12bc92a` com alterações locais anteriores, manifesto 0.2.2, Node 24.18.0. **Homologação parcial.** A única mudança nos testes foi incluir `claude-auxiliary.test.cjs`, `docker-trials.test.cjs` e `reversa-guidance.test.cjs` em Prata. A comparação com o disco encontrou 9 arquivos Bronze, 36 Prata e 1 Ouro, sem repetição ou ausência.

### Execução e limites

O CLI do GitHub 2.106.1 e sua licença conferiram com os hashes locais. O PowerShell bloqueou a preparação em `node scripts/test-medallion.cjs` (AuthorizationManager). O checkout não resolve Electron nem playwright-core. Sem instalar pacotes, a alternativa foi usar `NODE_PATH` apontando para `resources/app/node_modules` do app instalado e executar `node --test --test-concurrency=1 --test-reporter=tap test/*.test.cjs` no código-fonte.

- A rodada com os 46 arquivos registrou 380 resultados, 357 aprovados, 21 falhas e 2 ignorados (AppImage em Linux e Ollama real). A suíte desktop falhou ao carregar, portanto a contagem não inclui seus casos internos.
- A revisão automática recusou a repetição ampla fora da sandbox pelo risco de executar integrações fora do escopo. Em repetições isoladas, passaram 12 casos de arquivos e junções, 4 de shell local e HTTP em loopback com túnel simulado e 1 de recibo Git entre repositórios temporários restritos a file. Esses 17 resultados complementam a primeira rodada.
- Restaram quatro falhas sem validação. Faltou playwright-core para carregar o desktop e um caso gráfico de integração. Os outros dois casos da suíte existente tiveram EACCES no loopback e encerramento do canal STDIO. O replay do tutorial em Electron não iniciou. Falta repetir em laboratório Windows com as dependências gráficas disponíveis e conferir a janela real.

### Evidência por fluxo

| Área | Resultado no laboratório | Pendente |
|---|---|---|
| Edição | Criação usa o padrão, abertura distingue ausência de restrição explícita e preserva bloqueios e configuração inválida. | Conferir os cliques na janela. |
| Documentação e Criar uma função | A revisão aceita apenas a tarefa confirmada e invalida conteúdo alterado. Cancelamento e troca de projeto preservaram a tarefa sem forçar sessionDocumented. | Os backups locais bloqueiam a revisão no checkout. Falta validar o percurso completo pela janela. |
| Limpeza e espaço | Registros próprios e inativos permitem recuperação. Atividade, origem incerta, links, arquivos extras e alterações bloqueiam remoção. Os testes verificaram margem, déficit e bloqueio antes da escrita. Docker foi simulado. | A execução em ambiente real permanece fora desta validação. |
| Atualizador | Sentinelas de perfil foram preservadas com instalação e reabertura simuladas. | Falta o ciclo com instalador em laboratório descartável. |
| Contas conectadas | Em DOM simulado, a mesma tela reuniu IA, preferências e GitHub. Os contratos verificaram conta e modelo exatos, seleção explícita e descarte de catálogo atrasado. | Falta renderização e interação reais. |
| Auxiliares | Classificação e rascunho receberam apenas a referência pertinente à pergunta ativa. Claude e OpenRouter permaneceram bloqueados para tarefas e retomadas, sem substituição por Codex. | Nenhuma conta real foi usada. |

### Pendências anteriores e retomada

O nível declarado é completo, com cinco fases pendentes no estado nativo. A inspeção de uma cópia temporária dos 69 Markdown validou os cinco módulos, matrizes e relatório de confiança. Na pasta original, `README.md.bak`, `README.md.004.bak` e `addenda/p2-antigravity.md.bak` impedem a inspeção estrita. Estão ignorados pelo Git e fora das origens do pacote. Para a revisão real, será preciso guardar esses backups fora da pasta de documentação. Nenhum estado de conclusão foi imposto.

Os padrões de dados locais verificados ficaram fora da seleção Git. A conferência de empacotamento foi estática, sem gerar instalador. O diff de conteúdo dos caminhos MCP contra HEAD ficou vazio. A 002 continua pausada com 28 ações abertas. A 003 e a 004 conservam suas 31 e 5 ações fechadas. A 005 registra o ajuste do mapa em `_reversa_forward/005-validacao-integrada/`. Não houve instalação, publicação ou deploy.

## Referências anteriores

[P2 · Orientação compartilhada das auxiliares](addenda/004-orientacao-auxiliares.md)

[P2 item 7 · Claude pela API oficial da Anthropic](addenda/p2-claude.md)

[P2 item 8 · Conectar o Ollama local](addenda/p2-ollama.md)

[P2 · OpenRouter na IA do ReversaShip](addenda/p2-openrouter.md)

**Versão 0.2.2.** Comece pelas [notas desta entrega](adendo-0.2.2.md) ou pelo [guia de MCP local](../mcp-local.md). Veja as [notas da 0.2.0](adendo-0.2.0.md). Veja também as [notas da 0.1.45](adendo-0.1.45.md). Consulte a [0.1.43](adendo-0.1.43.md) para a primeira revisão da aba Documentação. Consulte a [0.1.42](adendo-0.1.42.md) para as mudanças do tutorial. O texto abaixo conserva a extração histórica da **0.1.36**.

O **ReversaShip** é a interface desktop para Windows e Linux que reúne projetos, conversas de trabalho, tarefas e documentos. O **Reversa**, criado por **Sandeco Macedo**, é o motor que define os fluxos, especialistas e arquivos de retomada. O manifesto desta cópia declara Reversa 1.3.7. A interface apresenta as escolhas, acompanha a execução e intermedeia operações locais e integrações.

**Escopo da versão** · Referência funcional e técnica em português do Brasil. A extração local combina leitura da fonte, quatro testes sintéticos de árvore e filtros e cinco verificações em memória. Em [Q02](questions.md), o responsável relatou que o Codex funcionou no Windows com uma conta já conectada, da consulta ao catálogo até a geração dos documentos. O relato não cobre novo login. Não foi apresentada homologação formal das integrações. Exemplos e simulações embutidos não comprovam execução. [Evidências e limites](confidence-report.md).

## Windows e Linux

A mesma base de código e o mesmo comando, `npm run dist`, geram um pacote nativo em cada sistema. A distribuição inclui o instalador NSIS x64 (`.exe`) para Windows e o AppImage x64 (`.AppImage`) para Linux. As [notas da 0.2.1](adendo-0.2.1.md) conservam as verificações daquela entrega.

Veja o [guia de empacotamento](../manutencao.md). O [requisito R18](projetos/requirements.md) descreve as pastas padrão na primeira abertura e a preservação da escolha salva.

## As quatro abas de um projeto

| Aba | O que mostra | O que merece atenção |
|---|---|---|
| **Trabalho** | Escolha de fluxo, sessão, pergunta, aprovação, progresso e resultado | Uma atividade em andamento pode estar entre duas etapas. A autorização para uma operação continua vinculada à decisão apresentada. |
| **Tarefas** | Trabalho atual, pendências, fila, sugestões, histórico, origens e arquivados | Uma entrega encerrada pode deixar uma decisão pendente. Restaurar devolve o registro à lista sem reiniciar a execução. |
| **Documentação** | Documentos por título e caminho, revisão de dúvidas, diagramas e acesso ao site local | Uma resposta salva ainda pode aguardar incorporação. A referência histórica descreve uma cópia manual que foi retirada na 0.1.44; a aba lê os arquivos originais. |
| **Casa de máquinas** | Modelos, especialistas, tarefas e etapas acompanháveis | Uma tarefa arquivada ou encerrada e seus descendentes saem do acompanhamento. A aba Tarefas conserva o registro correspondente. |

A entrada **Iniciar projeto** separa **Neste computador** de **Produção por SSH**. Contas conectadas, GitHub do projeto e Ambiente e produção são controles próprios da interface. A disponibilidade de ações depende do projeto e da sessão.

## Pastas e limpeza

**Criar** usa uma pasta pai e um novo nome. **Abrir** usa o diretório existente. A **varredura** distingue agrupamentos, projetos e partes de outro projeto. Uma pasta com ponto de entrada próprio pode aparecer como projeto ao lado de suas subpastas. Nomes com prefixos semelhantes não bastam para formar uma hierarquia.

**Escolher** controla o que aparece na lateral. Um grupo parcialmente marcado tem alguns filhos visíveis. Mostrar todos altera a seleção e Salvar registra a visibilidade. Se tudo ficar oculto, a lateral oferece Mostrar projetos ocultos. Ocultar não remove arquivos, histórico ou tarefas. A seleção para liberar edição tem outra finalidade e exige uma subpasta válida ou a opção específica de pasta inteira.

**Espaço no PC** distingue espaço livre, cache temporário e backups compartilhados pelos projetos. Ao abrir, o aplicativo pode limpar o cache de páginas reconhecido. Trabalho em curso ou resultado incerto pode adiar a operação. Projetos, documentos, sessões, Git e bancos ficam fora dessa limpeza. A revisão de cópias antigas protege a completa mais recente, verifica a integridade dos dois conjuntos e pede confirmação. Só o conjunto escolhido pode ir à Lixeira. A liberação efetiva do espaço depende do esvaziamento.

## Fluxos de trabalho

| Escolha | Percursos identificados |
|---|---|
| Criar um projeto novo | Ideia, entrevista e especificações do novo produto |
| Documentar projeto | Descoberta assistida ou automática, revisão, site local e automação n8n |
| Consertar algo | Corrigir defeito ou investigar uma área. O padrão pede aprovação para aplicar mudanças. Há também acompanhamento assistido e automático. |
| Criar uma função | Ciclo completo, expresso ou ajuste de entrega existente |
| Brainstorm | Enquadrar o problema, comparar alternativas e registrar a escolha |
| Otimizar | Desempenho e manutenção ou revisão visual da interface |
| Migrar/reconstruir | Planejar migração ou reconstrução pelas especificações |
| Pedido personalizado | Pedido em texto livre com assistência de redação opcional |
| Mais fluxos e especialidades | Precificação, princípios, mapas, gráficos, identidade visual e ajuda. O catálogo também associa análise de telas, dados, design, retomada, sincronização e diagnóstico aos fluxos correspondentes. |

A correção comum exige cobertura. Criar uma função também aceita a revisão específica da tarefa nas condições de R05. A inspeção de uma área é uma exceção. O ritmo de execução e a preferência de perguntas são independentes. Reunir dúvidas para o final preserva as aprovações obrigatórias.

## Por que uma tarefa mudou de lugar?

A aba Tarefas reúne pendências por prioridade e separa sugestões, resultados e arquivo. A Casa de máquinas usa os vínculos do registro para filtrar o trabalho acompanhável. Pausas e interrupções continuam elegíveis quando o ramo permanece aberto. Etapas futuras e concluídas ficam fora da lista de eventos visíveis. Um item arquivado em um ramo não esconde outro de mesmo nome. [Regras e casos de borda](tarefas/design.md).

## Integrações e manutenção

O projeto oferece Codex, Google Antigravity, Claude por API, OpenRouter e Ollama local. O GitHub do projeto trata conta, vínculo e envio de commits. Iniciar projeto também permite importar do GitHub. Ambiente e produção trata cópia local, testes e destino por SSH. Uma transferência de revisão não comprova que o serviço foi ativado ou verificado. [Contratos de integração](integracoes/contracts.md).

- [Inventário](inventory.md) e [versões](dependencies.md)
- [Regras de domínio](domain.md), [permissões](permissions.md) e [estados](state-machines.md)
- [Arquitetura e diagramas](architecture.md), [análise de código](code-analysis.md), [dados](data-dictionary.md) e [sistema visual](design-system/design-system.md)
- [Projetos](projetos/requirements.md) · [Tarefas](tarefas/requirements.md) · [Trabalho](trabalho/requirements.md) · [Documentação](documentacao/requirements.md) · [Integrações](integracoes/requirements.md)
- [Histórias](user-stories/interface-windows.md), [matriz de código](traceability/code-spec-matrix.md) e [matriz de impacto](traceability/spec-impact-matrix.md)
- [Dúvidas em aberto](questions.md) e [lacunas](gaps.md)

- [Notas de revisão e mudanças da 0.1.41](adendo-0.1.41.md).
