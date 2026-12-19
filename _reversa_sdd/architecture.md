# Arquitetura do ReversaShip 0.1.36

> Atualização 0.1.40: o tutorial usa cenas isoladas sem chamadas de negócio ou rede. A versão também inclui preparo de deploy, execução sob receita e produção estática local. Ver [adendo](adendo-0.1.40.md).

🟢 CONFIRMADO por package.json, desktop/main.cjs e desktop/preload.cjs. O Electron separa a janela com sandbox e isolamento de contexto do processo com acesso ao sistema. A janela não recebe Node diretamente. O preload expõe reversaDesktop com chamadas assíncronas e assinatura de eventos. O processo principal valida remetente e frame. A resposta é value ou error. Os eventos retornam pelo canal reversaship:event.

[Contexto](c4-context.md) · [Contêineres](c4-containers.md) · [Componentes](c4-components.md) · [Modelo lógico](erd-complete.md) · [Impacto](traceability/spec-impact-matrix.md)

## Fronteiras de integração

| Origem | Destino e formato | Limite observado |
|---|---|---|
| workspace.js | IPC Electron com objetos por método | save-view preserva estado visual, session conduz trabalho |
| sessions.cjs | driver OpenAI/Codex e ferramentas do Reversa | Decisões e aprovações são eventos separados das mensagens de progresso |
| projects.cjs | Arquivos locais, JSON e Markdown | Raiz validada e limites de leitura |
| github.cjs e github-first.cjs | Git, utilitário GitHub e API remota | Primeiro repositório e envio existente têm verificações distintas |
| delivery.cjs | Docker Compose, Node, Git e SSH | Teste associado à revisão, transferência distinta de ativação |
| updates.cjs | Plano JSON e executor registrado | Conferência de destino, opção, ticket, expiração, vínculo e confirmação |
| main.cjs | Diálogos, Lixeira e janela de site | Site local e referências HTTPS têm manipuladores próprios |
| diagram.js | Mermaid em quadro isolado | Protocolo rs-diagram limitado aos recursos embarcados |

Não foi localizada API HTTP pública produzida pela interface. OpenAPI não se aplica aos canais IPC locais. A lista de integrações descreve adaptadores presentes na fonte, sem afirmar disponibilidade, autenticação ou sucesso em produção.

## Pontos de manutenção

🟡 INFERIDO. A concentração de navegação, simulação e sessões em app/workspace.js aumenta o risco de atribuir comportamento de demonstração ao desktop. Mudanças na conclusão afetam a projeção visual e a validação nativa. Os testes presentes cobrem recortes específicos. Não há base local para avaliar atualização de dependências ou desempenho real.

**Revisão 0.2.3** · O [executor](../scripts/test-medallion.cjs) inclui a janela Playwright em `npm test` no Windows. Ele abre o replay do tutorial em outro processo Electron. O [inventário](../test/MEDALLION.md) distingue DOM simulado, janela real e roteiro gravado. Consulte os [resultados da fonte](adendo-0.2.3.md#auditoria-medallion).
