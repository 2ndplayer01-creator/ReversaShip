# Relatório de confiança · ReversaShip

Revisão documental concluída em 19/12/2026 pelo reversa-reviewer. Nível completo, organização por módulo e validação em chat. A referência é a fonte local 0.2.3, base 060fba8 com alterações até a entrega 015.

## Resumo geral

**Confiança documental de 90%**. Há uma decisão de escopo em aberto no Windows e um achado para conferir na janela Linux. A pontuação mede a sustentação documental das regras. Não representa uma taxa de aprovação de testes nem certifica a operação em produção.

| Nível | Quantidade | Percentual |
|---|---:|---:|
| 🟢 Confirmado | **33** | 82,5% |
| 🟡 Inferido ou com evidência parcial | **6** | 15% |
| 🔴 Lacuna | **1** | 2,5% |
| Total de itens | **40** | 100% |

A conta é (33 + 6 × 0,5) / 40. Seguindo o critério da [revisão de 0.1.40](confidence-report-0.1.40.md), contam-se uma vez as 32 regras R01–R32, cinco prioridades técnicas inferidas e as três questões. Q02 é confirmada apenas quanto ao relato histórico. Q03 entra como evidência parcial. Critérios, tarefas, contratos, diagramas e vínculos de rastreabilidade não duplicam a contagem.

## Por especificação

| Módulo | 🟢 | 🟡 | 🔴 | Confiança |
|---|---:|---:|---:|---:|
| Projetos | 6 | 2 | 1 | 77,78% |
| Tarefas | 3 | 1 | 0 | 87,50% |
| Trabalho | 6 | 1 | 0 | 92,86% |
| Documentação | 4 | 1 | 0 | 90,00% |
| Integrações | 14 | 1 | 0 | 96,67% |
| Total | 33 | 6 | 1 | 90,00% |

## Lacuna pendente e achado para a revisão geral

- 🔴 [Q01 · Projetos R11](questions.md#q01--pastas-de-rede-no-windows) permanece aberta por orientação anterior. O formulário reconhece a sintaxe UNC e o desktop exige letra de unidade após a resolução no Windows. Faltam definir o suporte esperado e verificar separadamente UNC direto e unidade mapeada.
- 🟡 [Q03 · Projetos R11 e R18](questions.md#q03--caminhos-locais-no-linux) registra evidência parcial. Em teste isolado, absoluteFolder devolveu texto vazio para /home/exemplo/Projetos/App. A base inicial segue outra rotina. Ainda falta conferir na janela Linux se o resultado afeta Criar e Abrir. A orientação recebida define como registrar o achado e preserva o fluxo atual.
- 🟢 [Q02 · Integrações](questions.md#q02--integrações-homologadas) mantém integralmente a resposta de 17/12/2026 referente à 0.1.36. A evidência não foi estendida à 0.2.3.

## Revisão por módulo

- [Projetos](projetos/requirements.md) · R01 distingue a escolha exata de uma pasta da classificação feita pela varredura. R12 delimita a limpeza de cache. R28 separa a recuperação de temporários de compilação da revisão de cópias de R02.
- [Tarefas](tarefas/requirements.md) · R04 e R13 incluem o estado Falhou no histórico e no arquivamento elegível. R03 mantém o filtro por identidade.
- [Trabalho](trabalho/requirements.md) · R05 admite confirmação de documentos para uma tarefa de função específica. Isso preserva o critério de conclusão da descoberta de R14. R29 distingue aviso MCP de decisão e retomada.
- [Documentação](documentacao/requirements.md) · R08 descreve a consulta dos originais desde a retirada da cópia na 0.1.44. R21 distingue busca no corpo, no título e no caminho.
- [Integrações](integracoes/requirements.md) · R09 diferencia abertura deliberada e ajuste da política. R27 distingue site local e ativação do túnel. R30–R32 cobrem operações de repositório, seleção de executor e atualização do desktop.

## Histórico de reclassificações

| De | Para | Item | Evidência |
|---|---|---|---|
| 🔴 | 🟡 | Q03 · Efeito possível na janela Linux | app/workspace.js:2138–2147,2220–2226,2244–2248, desktop/project-base.cjs:7–28 e orientação de 19/12/2026 |
| 🟡 | 🟢 | Vínculo da ponte de eventos com Trabalho | desktop/preload.cjs:51–56 e [contrato](trabalho/contracts.md) |
| 🟡 | 🟢 | Vínculo da ajuda à resposta com Integrações | desktop/answer-help.cjs:133–156 e [desenho](integracoes/design.md) |

A primeira reclassificação entra na pontuação. As outras duas são vínculos da matriz. As cinco novas regras têm evidência direta. Os textos corrigidos descrevem o comportamento verificado atual. A mudança de Q02 de 🔴 para 🟢 pertence à revisão anterior.

## Evidências e limites

Os cinco módulos têm 15 arquivos canônicos e cinco contratos. A inspeção local abrange 80 documentos Markdown. A [matriz de código](traceability/code-spec-matrix.md) cobre 191 caminhos, com 62 citações diretas, 119 associações funcionais inferidas e 10 itens de apoio. A [matriz de impacto](traceability/spec-impact-matrix.md) relaciona condições observáveis entre módulos. A ausência de surface.json impediu a comparação com modules e organization_suggestion.features do Scout. A conferência usou a árvore local, o índice e os adendos. Não foi encontrado diretório OpenAPI.

A verificação focada anterior ao fechamento documental registrou 38 casos aprovados em execução restrita e dois de links simbólicos aprovados em separado, nas suítes project-list, sdd-map, tutorial, feature-reviews e work-manager. O inventário de 48 suítes confere com o disco. Não houve execução da suíte inteira, teste da janela Linux ou uso de serviços externos nesta revisão.

## Recomendações

- [ ] Na revisão geral, conferir na janela Linux os quatro casos de [Q03](projetos/tasks.md), combinando Criar ou Abrir com digitação ou seletor. Registrar o resultado de cada caso e a versão observada.
- [ ] Manter [Q01](gaps.md) aberta até haver decisão de escopo e evidência específica para os dois tipos de caminho no Windows.

## Retomada

Após a revisão até 015, a [entrega 016](../CHANGELOG.md#024) acrescentou o critério R30d à mesma documentação. A evidência cobre o guia e a abertura do formulário SSH em Electron isolado no Windows. Mantêm-se a pontuação da revisão anterior, as decisões e as pendências abaixo. A 002 segue pausada. A preparação da build fica para o próximo trabalho.

O reversa-reviewer concluiu a revisão de cinco especificações. Uma questão nova recebeu orientação documental. Das três questões registradas, duas tiveram resposta incorporada e uma permanece sem resposta. A verificação gráfica de Q03 segue pendente. A revisão foi local.

O estado de instalação do Reversa 1.3.7 conserva as cinco fases de descoberta pendentes, sem checkpoints de fase. Por isso o mapa indica cobertura parcial mesmo com os arquivos presentes. O fluxo 015 está concluído, a fila 014 está concluída e a 002 permanece pausada. A cópia anterior está em `.reversa/backups/reversa-reviewer-20261219/_reversa_sdd/`. Retomar a revisão geral por [lacunas](gaps.md), [perguntas](questions.md) e [verificações de Projetos](projetos/tasks.md).
