# Testes Medallion

Execute com as dependências do lockfile instaladas (`npm ci`). Cada arquivo de teste pertence a uma camada em [medallion-suites.json](medallion-suites.json); o executor recusa arquivos ausentes, repetidos ou sem camada. Nomes históricos como `gold.test.cjs` não definem a camada.

| Organização interna | O que verifica | O que não comprova |
| --- | --- | --- |
| Bronze | Regras rápidas e determinísticas: interpretações, controles de decisão, estados e estrutura do tutorial. | Renderização real, persistência e integração. |
| Prata | Contratos entre componentes: login/cancelamento, sessões, armazenamento, preparação e revisão de deploy, entrega e retomada. | Saída de rede confirmada em contas reais, deploy público ou comportamento no instalador. |
| Ouro | App Electron com perfis/dados de laboratório via Playwright, mais verificação independente do tutorial renderizado em Electron sem janela visível. O replay é offline. | Interface completa em todos os ambientes, login em Windows limpo, execução real dos três exercícios da calculadora durante o tutorial ou túnel público. |

No Windows, `npm test` roda a suíte inteira em uma única chamada. As camadas são só uma classificação interna, não passos separados. `REVERSASHIP_TEST_INSTALLED_EXE` aponta a parte Playwright para um executável de laboratório.

Testes reais opcionais continuam desligados por padrão (por exemplo, `REVERSASHIP_TEST_LIVE_CODEX=1`). Uma execução padrão com casos ignorados não prova os modos opcionais. Não habilite esses modos com dados ou contas de produção. Registre o comando, a versão, o alvo (fonte ou executável), as contagens de aprovados/falhas/ignorados e se os serviços eram simulados ou reais.

## Matriz da auditoria

| Camada | Lacuna ou risco apontado | Decisão de verificação |
| --- | --- | --- |
| Bronze | Validar fixture ou roteiro pode passar mesmo com UI quebrada; nome do arquivo pode induzir à camada errada. | Roteiro, regras e estrutura ficam em Bronze. A lista do executor é a referência e não substitui execução de UI. |
| Prata | Testar só o caminho feliz não detecta confirmação enganosa nem falha de gravação após o envio. | Priorizar estados de falha, confirmação exata de revisão/destino e separação entre resultado remoto e registro local; simular esta fronteira, sem usar produção. |
| Ouro | A suíte Playwright não substitui renderização integral do replay nem onboarding com contas reais numa instalação limpa. | Executar o teste Electron do replay separadamente na mesma camada; reportar Playwright, replay e opt-ins separadamente. Manter Windows limpo e túnel público como não homologados. |

A matriz descreve o que se pretende demonstrar em cada camada, não o resultado de uma execução.

### Espaço de empacotamento

Prata verifica com arquivos sintéticos: só publica o pacote conferido; se falhar, recolhe apenas o preparo próprio; não sobrescreve instalador existente; bloqueia antes de empacotar sem espaço; conserva diretórios ativos, recentes ou sem marca. Isso não substitui o ensaio do NSIS em Windows.
