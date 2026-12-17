# Matriz de impacto

🟡 INFERIDO das chamadas e dos dados compartilhados.

| Mudança | Efeito direto | Efeito cruzado | Invariante |
|---|---|---|---|
| projetos · normalização | Menu e cadastro | Trabalho e permissões | Ocultar não altera o cadastro |
| projetos · ocupação | Cache e cópias | Sessões e atualizações | Resultado incerto preserva dados |
| tarefas · IDs e estados | Histórico e arquivo | Casa de máquinas | Exclusão por vínculo, sem mutação |
| trabalho · conclusão | Resultado e fila | Documentação e funções | Cinco fases e fila vazia na descoberta |
| documentacao · títulos e respostas | Seleção e perguntas | Revisão em Tarefas | Revisão antiga não grava |
| integracoes · destino ou revisão | GitHub e produção | Autorizações de Trabalho | Mudança exige nova conferência |