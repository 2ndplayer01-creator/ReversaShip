# Análise de código · ReversaShip 0.2.3 e alterações locais

Esta leitura estática resume os pontos em que uma decisão atravessa mais de um módulo. Os detalhes técnicos, critérios e contratos ficam nas cinco especificações. Consulte a [matriz de código](traceability/code-spec-matrix.md) para localizar cada arquivo.

## Pastas, visibilidade e espaço no PC

🟢 A seleção explícita procura a pasta exata. Uma pasta agrupada também pode ter uma entrada própria (app/project-list.js:12–81). No Windows, a resolução do caminho no desktop impõe uma condição adicional à do formulário. No Linux, distinguir a base inicial do campo de entrada. Ver [questões registradas](questions.md). O cache, a revisão de cópias e a recuperação de temporários têm controles separados (desktop/storage.cjs:29–58,139–155 e desktop/main.cjs:743–751).

[Desenho de Projetos](projetos/design.md) · [Fluxograma](flowcharts/projetos.md)

## Tarefas e filtros da Casa de máquinas

🟢 view separa arquivo, pedidos vinculados, histórico e pendências. Falhou pode entrar no histórico. roomFilter segue os IDs dos ancestrais e trata encerramento e arquivo separadamente da falha (app/work-manager.js:172–194 e app/project-list.js:104–122).

[Desenho de Tarefas](tarefas/design.md) · [Fluxograma](flowcharts/tarefas.md)

## Trabalho, sessão e Casa de máquinas

🟢 A rota passa de entryForSession ao executor da conta (app/workspace.js:4193–4204 e desktop/sessions.cjs:721–723,802). Aprovação de uma documentação para uma tarefa não conclui a descoberta. O observador MCP reconcilia o evento de uma inscrição ao reabrir o canal sem iniciar uma segunda execução (desktop/feature-reviews.cjs:124–145 e desktop/mcp-observation.cjs:178–187).

[Desenho de Trabalho](trabalho/design.md) · [Fluxograma](flowcharts/trabalho.md)

## Documentação, respostas e site

🟢 collectDocuments lê a saída configurada sem duplicar documentos. O mapa registra omissões e fases pendentes. A revisão exige a mesma versão, ID pendente e resposta válida (desktop/projects.cjs:284–304, app/sdd-map.js:66–85 e desktop/documentation-review.cjs:26–52).

[Desenho de Documentação](documentacao/design.md) · [Fluxograma](flowcharts/documentacao.md)

## Contas, permissões, ambiente e entregas

🟢 A abertura explícita verifica a política existente. Um vínculo de repositório não concede autorização de envio. A entrega simples revalida a revisão e distingue o recibo da ativação. O plano de servidor, o túnel e o instalador do desktop usam controles independentes (desktop/main.cjs:298–312,350–386,453–468,547–559,679–699).

[Desenho de Integrações](integracoes/design.md) · [Fluxograma](flowcharts/integracoes.md)
