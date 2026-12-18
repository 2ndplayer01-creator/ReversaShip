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

## Dependências acrescentadas na 0.1.40

| Origem | Destino | Efeito observável |
|---|---|---|
| Projetos R18 | Trabalho R19 | firstUse precede o salvamento da base e governa a abertura automática |
| Trabalho R19–R20 | Tarefas R04 | A leitura e o filme não iniciam uma execução |
| Trabalho R14 | Documentação R21 | O mapa distingue nível, disponibilidade e conclusão nativa |
| Integrações R22–R23 | Projetos e Trabalho | Cancelamento de login de IA e escolha de conta GitHub têm identidades separadas |
| Projetos R11 e Integrações R09, R24 | Trabalho → Preparar deploy | A pasta, a política e o destino delimitam o preparo |
| Integrações R25–R26 | R16–R17 | Receita gerenciada bloqueia o atalho simples. A consulta não autoriza uma etapa |
| Integrações R27 | Projetos e Trabalho | A versão local fica fora do desenvolvimento e depende da revisão e porta conferidas |
