# Domínio da interface Windows

> **Atualização 0.1.44:** as referências à cópia manual de documentos e a applyDocuments registram o funcionamento anterior. A edição atual lê os originais e não executa essa cópia.

Um **projeto** reúne pasta, preferências e trabalhos. Um **agrupamento** organiza projetos no menu. Uma **sessão** é a conversa de execução. Uma **tarefa** guarda o pedido e seu resultado mesmo quando a sessão sai da tela. Uma **etapa** é uma atividade dentro do trabalho. A **receita** define operações de ambiente ou entrega. O **motor Reversa**, de Sandeco Macedo, define os processos e especialistas. O ReversaShip apresenta escolhas e aplica controles locais.

## Regras confirmadas na fonte

| ID | Regra | Evidência |
|---|---|---|
| R01 | Ocultar altera a lateral e preserva a pasta e os trabalhos. A classificação da varredura é independente. | app/project-list.js · visible e app/workspace.js · chooseProjects |
| R02 | A limpeza automática se limita ao cache HTTP validado. A última cópia completa permanece protegida na revisão manual. | desktop/storage.cjs · startupCache, inventory e recycle |
| R03 | Um descendente de tarefa encerrada ou arquivada sai da Casa de máquinas pelo vínculo de ID. | app/project-list.js · roomFilter |
| R04 | Uma tarefa pode ter resultado histórico e decisão pendente. Restaurar não inicia trabalho. | app/work-manager.js · classify e view, app/workspace.js · projectTasks |
| R05 | Correção comum e criação de função dependem de cobertura. A inspeção de área tem tratamento distinto. | app/workspace.js · needsCoverage e complete |
| R06 | O modo de dúvidas não substitui decisões obrigatórias. | app/index.html · rs-question-help, desktop/interpreter/index.cjs · reviewRequest |
| R07 | Uma revisão desatualizada de respostas é recusada. | desktop/documentation-review.cjs · fillDocumentationAnswers |
| R08 | A cópia manual preserva nomes existentes no destino. | desktop/projects.cjs · applyDocuments |
| R09 | Autorizações para editar dependem da política e da revisão atual. | desktop/edit-policy.cjs · savePolicy |
| R10 | Envio GitHub, transferência SSH e ativação são operações separadas. | desktop/github.cjs · push, desktop/delivery.cjs · deliverRevision, desktop/updates.cjs · perform |

[Estados](state-machines.md) · [Permissões](permissions.md) · [Dúvidas](questions.md)