# 008-openrouter · OpenRouter em tarefas · 2026-12-18 · legado

## Vigência
Vigente desde 2026-12-18.

## Resumo da entrega
6 ações concluídas. OpenRouter usa uma conta explícita e um único modelo com suporte às ferramentas do app.

## Impacto por artefato da extração
| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | regra-alterada | OpenRouter usa uma conta explícita e um único modelo com suporte às ferramentas do app. |
| [Domínio](../domain.md#regras-confirmadas-na-fonte) | R06 | regra-nova | A seleção de outra conta durante uma tarefa não substitui a identidade da conversa original. |

## Contrato verificado
A seleção em [Contas conectadas](p2-openrouter.md) usa os identificadores da 003. A 008 substitui a indisponibilidade da 006. O processo principal usa [Chat Completions com ferramentas](https://openrouter.ai/docs/guides/features/tool-calling) e [roteamento](https://openrouter.ai/docs/guides/routing/provider-selection) com require_parameters habilitado e allow_fallbacks desabilitado. Nenhum cliente externo recebe a chave. O adaptador rejeita modelo divergente, retorno incompleto e chamadas simultâneas. O host pode variar entre envios do mesmo modelo.

A sessão usa o [host local da 007](007-claude-api.md), com os mesmos limites de texto, ferramentas e aprovações. Não há cópia do perfil do Codex. Um erro de cota exige decisão da pessoa. A interrupção local não garante estorno.

## Evidência
Passaram 19 testes nas duas APIs com contas, transporte e cofres fictícios. O teste de tarefa percorreu etapa, recusa, pergunta, resposta, pausa, retomada e interrupção com B livre. A compatibilidade de cada modelo real e o cofre da instalação pessoal ficaram fora do ensaio.

## Regras sob vigilância
W001 (local · `_reversa_forward/008-openrouter/regression-watch.md`)

## Fontes
Requisitos (local · `_reversa_forward/008-openrouter/requirements.md`), impacto (local · `_reversa_forward/008-openrouter/legacy-impact.md`), ações (local · `_reversa_forward/008-openrouter/actions.md`) e execução (local · `_reversa_forward/008-openrouter/progress.jsonl`).
