# Arquitetura do ReversaShip · 0.2.3 com alterações locais

> Atualização 0.1.40: o tutorial usa cenas isoladas sem chamadas de negócio ou rede. A versão também inclui preparo de deploy, execução sob receita e produção estática local. Ver [adendo](adendo-0.1.40.md).

🟢 CONFIRMADO por package.json, desktop/main.cjs e desktop/preload.cjs. O Electron separa a janela com sandbox e isolamento de contexto do processo com acesso ao sistema. A janela não recebe Node diretamente. O preload expõe reversaDesktop com chamadas assíncronas e assinatura de eventos. O processo principal valida remetente e frame. A resposta é value ou error. Os eventos retornam pelo canal reversaship:event.

[Contexto](c4-context.md) · [Contêineres](c4-containers.md) · [Componentes](c4-components.md) · [Modelo lógico](erd-complete.md) · [Impacto](traceability/spec-impact-matrix.md)

## Fronteiras de integração

| Origem | Destino e formato | Limite observado |
|---|---|---|
| workspace.js | IPC Electron com objetos por método | save-view preserva estado visual, session conduz trabalho |
| sessions.cjs | driver da conta e ferramentas do Reversa | Decisões e aprovações são eventos separados das mensagens de progresso |
| sessions.cjs e feature-reviews.cjs | Estado, índice e documentos locais | R05 vincula a confirmação de uso à tarefa e à versão dos arquivos |
| mcp-server.cjs e mcp-observation.cjs | Cliente local e ponte stdio | R29 distingue encaminhamento, avisos e decisões nativas |
| projects.cjs | Arquivos locais, JSON e Markdown | Raiz validada e limites de leitura |
| github.cjs e github-first.cjs | Git, utilitário GitHub e API remota | Primeiro repositório e envio existente têm verificações distintas |
| github-repositories.cjs | github-local.cjs, github-clone.cjs e API GitHub | R30 separa vínculo, clone, criação ou reutilização de fork e confirmação |
| local-web.cjs e local-access.cjs | Site em loopback e conector Cloudflare | R27 requer nova autorização para iniciar exposição pública |
| app-update.cjs | Assistente de atualização do desktop | R32 é separado do plano de servidor |
| delivery.cjs | Docker Compose, Node, Git e SSH | Teste associado à revisão, transferência distinta de ativação |
| updates.cjs | Plano JSON e executor registrado | Conferência de destino, opção, ticket, expiração, vínculo e confirmação |
| main.cjs | Diálogos, Lixeira e janela de site | Site local e referências HTTPS têm manipuladores próprios |
| diagram.js | Mermaid em quadro isolado | Protocolo rs-diagram limitado aos recursos embarcados |

🟢 O canal local MCP usa HTTP em 127.0.0.1 no caminho /mcp com autenticação e autorização por projeto. POST transporta mensagens. Quando a observação está ativa, GET abre o canal e DELETE encerra a sessão. Há oito ferramentas, até 32 sessões e oito canais simultâneos. A inatividade sem conexão ou requisição pode expirar a sessão em 60 segundos (desktop/mcp-server.cjs:11,132–219,236,274–302,337). O observador limita página, inscrições por sessão e fila por inscrição a 64. A reconexão reconcilia o estado disponível em memória (desktop/mcp-observation.cjs:9,34–49,161–208). Consulte o [contrato da 013](../CHANGELOG.md#024).

🟢 Os cinco executores são registrados em desktop/providers.cjs:412. A seleção de modelo e os limites de cada conta estão no [comparativo](addenda/010-comparativo.md) e em [R31](integracoes/requirements.md). O servidor estático, a ponte IPC e o protocolo MCP têm finalidades distintas. Não foi encontrado contrato OpenAPI nesta saída.

## Pontos de manutenção

🟡 INFERIDO. A concentração de navegação, simulação e sessões em app/workspace.js aumenta o risco de atribuir comportamento de demonstração ao desktop. Mudanças na conclusão afetam a projeção visual e a validação nativa. Os testes presentes cobrem recortes específicos. Não há base local para avaliar atualização de dependências ou desempenho real.

**Revisão 0.2.3** · O [executor](../scripts/test-medallion.cjs) inclui a janela Playwright em `npm test` no Windows. Ele abre o replay do tutorial em outro processo Electron. O [inventário](../test/MEDALLION.md) distingue DOM simulado, janela real e roteiro gravado. Consulte os [resultados da fonte](adendo-0.2.3.md#auditoria-medallion).
