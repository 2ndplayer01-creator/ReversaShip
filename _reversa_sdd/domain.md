# Domínio do ReversaShip · Windows e Linux

Um **projeto** reúne pasta, preferências e trabalhos. Um **agrupamento** organiza projetos no menu. Uma **sessão** é a conversa de execução. Uma **tarefa** guarda o pedido e seu resultado mesmo quando a sessão sai da tela. Uma **etapa** é uma atividade dentro do trabalho. A **receita** define operações de ambiente ou entrega. O **motor Reversa**, de Sandeco Macedo, define os processos e especialistas. O ReversaShip apresenta escolhas e aplica controles locais.

## Regras confirmadas na fonte

| ID | Regra | Evidência |
|---|---|---|
| R01 | Ocultar altera a lateral e preserva a pasta e os trabalhos. A classificação da varredura é independente. | app/project-list.js · visible e app/workspace.js · chooseProjects |
| R02 | A revisão manual revalida o par escolhido e protege a cópia completa mais recente. | desktop/storage.cjs · inventory e recycle |
| R03 | Um descendente de tarefa encerrada ou arquivada sai da Casa de máquinas pelo vínculo de ID. | app/project-list.js · roomFilter |
| R04 | Uma tarefa pode ter resultado histórico e decisão pendente. Restaurar não inicia trabalho. | app/work-manager.js · classify e view, app/workspace.js · projectTasks |
| R05 | A correção comum exige cobertura. Criar uma função também admite revisão vinculada à tarefa. A inspeção de área é exceção. | app/workspace.js:595,5319–5320 e desktop/feature-reviews.cjs:124–145 |
| R06 | O modo de dúvidas não substitui decisões obrigatórias. | app/index.html · rs-question-help, desktop/interpreter/index.cjs · reviewRequest |
| R07 | Uma revisão desatualizada de respostas é recusada. | desktop/documentation-review.cjs · fillDocumentationAnswers |
| R08 | A consulta lê os originais e contabiliza omissões. | desktop/projects.cjs:294–304 |
| R09 | O app distingue abertura deliberada com política ausente e ajuste de política existente. | desktop/edit-policy.cjs · savePolicy |
| R10 | O envio GitHub revalida conta, URL, branch e commit. | desktop/github.cjs:220–225 |
| R11 | Distinguir a seleção de raiz da liberação de subpasta | [projetos](projetos/requirements.md) |
| R12 | Em startupCache, limpar somente o cache de páginas reconhecido | [projetos](projetos/requirements.md) |
| R13 | Arquivar apenas trabalhos elegíveis | [tarefas](tarefas/requirements.md) |
| R14 | Validar a conclusão declarada da descoberta | [trabalho](trabalho/requirements.md) |
| R15 | Separar a referência de arquivo da posição citada | [documentacao](documentacao/requirements.md) |
| R16 | Vincular entrega ao teste da revisão | [integracoes](integracoes/requirements.md) |
| R17 | Vincular a atualização ao plano autorizado | [integracoes](integracoes/requirements.md) |
| R18 | Na primeira abertura, tentar usar ou criar a base padrão do sistema | [projetos](projetos/requirements.md) |
| R19 | Exibir o tutorial offline sobre a mesma janela no primeiro uso ou por Ajuda. Pular ou sair encerra sem concluir. Só avançar no último quadro mostra a conclusão. | [trabalho](trabalho/requirements.md) |
| R20 | Em Trabalho, abrir “Como funcionam os fluxos” para leitura. Manter a expansão no redesenho e a seleção de fluxo fora do guia. | [trabalho](trabalho/requirements.md) |
| R21 | Separar nível declarado, cobertura e disponibilidade dos arquivos. Na busca, localizar o texto por arquivo e linha. | [documentacao](documentacao/requirements.md) |
| R22 | Cancelar apenas a tentativa de login correspondente, aguardar a liberação e preservar autorização concluída durante o cancelamento. | [integracoes](integracoes/requirements.md) |
| R23 | Separar escolha de conta do primeiro envio GitHub. Sem origin, conferir proprietário, escrita, repositório privado vazio e Actions desativado. Criação, desativação e envio têm decisões próprias. | [integracoes](integracoes/requirements.md) |
| R24 | Validar identidade SSH e raiz Git remota antes de vincular o destino à cópia de trabalho local. | [integracoes](integracoes/requirements.md) |
| R25 | Preparar do zero somente com destino e receita ausente. Criar a receita local, respeitar a política e exigir versionamento para revisão. | [integracoes](integracoes/requirements.md) |
| R26 | Revisar localmente a receita do commit e o destino. A consulta SSH é separada. Só a revisão da atualização fornece o ticket para uma etapa autorizada. | [integracoes](integracoes/requirements.md) |
| R27 | Isolar produção local do desenvolvimento. Ativar saída estática revisada em loopback, com confirmação, retorno e desligamento. Sem conector verificado, manter o acesso privado. | [integracoes](integracoes/requirements.md) |
| R28 | Separar o cache de R12 e as cópias de R02 da recuperação de diretórios temporários de compilação do desktop | [projetos](projetos/requirements.md) |
| R29 | Separar encaminhamento, observação e decisão. Em MCP, Documentar projeto pode iniciar após confirmação. Revisão, correção e função abrem rascunho após confirmação. O observador recebe avisos da tarefa iniciada sem executar decisões | [trabalho](trabalho/requirements.md) |
| R30 | Distinguir vínculo, clone e fork de envio. A prévia de github.com requer confirmação da operação específica em até cinco minutos e nova conferência do estado | [integracoes](integracoes/requirements.md) |
| R31 | Usar o executor da conta da sessão. Distinguir Codex, Google Antigravity, Claude via API, OpenRouter e Ollama local | [integracoes](integracoes/requirements.md) |
| R32 | No aplicativo empacotado, separar atualização do próprio desktop da atualização de servidor de R17. Conferir versão, consentimento, ociosidade e SHA-256 do pacote | [integracoes](integracoes/requirements.md) |

[Estados](state-machines.md) · [Permissões](permissions.md) · [Dúvidas](questions.md)
