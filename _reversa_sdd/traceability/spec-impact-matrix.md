# Matriz de impacto

Os vínculos indicam comportamentos compartilhados na fonte de 19/12/2026. Cada linha aponta uma condição que deve ser conferida ao alterar os módulos.

| Origem | Destino | Condição observável | Evidência |
|---|---|---|---|
| projetos R01, R11 | tarefas R04 | Ocultar filtra IDs. Abrir grupo manualmente não redireciona para outro cadastro. | 🟢 app/project-list.js:14–30,95–101 |
| projetos R02, R12, R28 | trabalho R14 e integracoes R17 | A atividade das sessões e operações incertas protege cópias e cache. A recuperação de compilação consulta ocupação e caminhos protegidos separadamente. | 🟢 desktop/storage.cjs:5–18,29–56,139–154 e desktop/main.cjs:743–751 |
| projetos R18 | trabalho R19 | firstUse é calculado antes de salvar a base e dispara o tutorial. | 🟢 desktop/main.cjs:735–737 e app/workspace.js:6479–6481 |
| tarefas R03, R04, R13 | trabalho R29 | Uma falha pode entrar no histórico sem fechar um ramo. O arquivo exclui por identidade. | 🟢 app/work-manager.js:182–194, app/project-list.js:104–122 e app/workspace.js:6150–6155 |
| trabalho R05 | documentacao R21 e tarefas R04 | A aprovação por tarefa depende de índice, contratos, matrizes, relatório e conteúdo estável. | 🟢 desktop/feature-reviews.cjs:52–145 e desktop/sessions.cjs:750–754 |
| trabalho R06, R14 | documentacao R07, R21 | As cinco fases com pending vazio determinam a conclusão da descoberta. O modo file preserva decisões obrigatórias. | 🟢 desktop/sessions.cjs:37–47 e desktop/interpreter/index.cjs:13–22 |
| trabalho R19, R20 | tarefas R04 | A apresentação de exemplo e a leitura do guia não iniciam um trabalho. | 🟢 app/tour.js:409–429, app/workspace.js:6326–6367 e test/tutorial.test.cjs:15–31 |
| trabalho R29 | tarefas R04 e documentacao R07 | Reconectar a inscrição pode informar pergunta ainda aberta. O aviso não responde nem aprova. | 🟢 desktop/mcp-observation.cjs:78–89,178–208 |
| documentacao R07 | tarefas R04 e trabalho R06 | A revisão separa perguntas pendentes, salvas e aplicadas. Revisão antiga não grava. | 🟢 desktop/documentation-review.cjs:26–52 e app/work-manager.js:172–185 |
| documentacao R08, R15, R21 | trabalho R05, R14 | A leitura usa originais. Omissões e fases pendentes aparecem no mapa. A geração do site é separada. | 🟢 desktop/projects.cjs:294–304, desktop/main.cjs:165–167 e app/sdd-map.js:66–85 |
| integracoes R09 | projetos R11 | Abertura manual local solicita a política. Revisões conflitantes impedem a alteração. | 🟢 app/workspace.js:1945–1955, desktop/main.cjs:453–468 e desktop/edit-policy.cjs:65–88 |
| integracoes R10, R23, R30 | projetos R01 e trabalho R06 | Vincular, importar e enviar exigem decisões distintas. Um ticket de vínculo não autoriza publicação. | 🟢 desktop/main.cjs:680–708 e desktop/github-repositories.cjs:123–147 |
| integracoes R30d | integracoes R10 e R24 | O guia lê dados locais sem iniciar envio ou operação SSH. O navegador só abre por ação explícita. | 🟢 app/workspace.js · vercelGuide, desktop/main.cjs · github-info e [janela 016](../../CHANGELOG.md#024) |
| integracoes R22, R31 | trabalho R06 | O cancelamento trata a tentativa de login. A sessão usa as configurações da conta selecionada. | 🟢 desktop/account-login.cjs:35–55 e desktop/sessions.cjs:721–723,802 |
| integracoes R24–R26 | integracoes R16–R17 e trabalho R06 | O destino e a receita condicionam a operação. Consulta não autoriza. Plano gerenciado impede entrega simples. | 🟢 desktop/main.cjs:345–349,371–386,547–559 e desktop/updates.cjs:98–116 |
| integracoes R27 | projetos R11 | Porta e versão isolam o site local. O túnel exige verificação e autorização próprias. | 🟢 desktop/main.cjs:350–369 e desktop/local-access.cjs:19–64 |
| integracoes R32 | trabalho e projetos | O instalador aguarda ociosidade antes e depois do preparo. | 🟢 desktop/main.cjs:298–312 e desktop/app-update.cjs:198–207 |

🟡 Ordem de regressão sugerida a partir dessas dependências · começar pela identidade de projeto e de tarefa, validar revisões de conteúdo e por fim conferir os adaptadores simulados. As relações não atribuem prioridade de produto.
