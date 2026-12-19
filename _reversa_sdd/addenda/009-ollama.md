# 009-ollama · Ollama local · 2026-12-18 · legado

## Vigência
Vigente desde 2026-12-18.

## Resumo da entrega
5 ações concluídas. Ollama exige identidade local coerente e modelo exato na resposta auxiliar.

## Impacto por artefato da extração
| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | regra-alterada | Ollama exige identidade local coerente e modelo exato na resposta auxiliar. |
| [Domínio](../domain.md#regras-confirmadas-na-fonte) | R06 | regra-nova | A seleção de outra conta durante uma tarefa não substitui a identidade da conversa original. |

## Identidade e capacidades
A conexão [Ollama](p2-ollama.md) permanece local. Um identificador reservado com provedor conflitante impede o envio. O [resultado do chat](https://docs.ollama.com/api/chat) precisa confirmar modelo, fim normal e esquema de cada campo. Preferências antigas sem campo de provedor continuam válidas quando a conta local está identificada. O app rejeita ferramentas inesperadas na resposta auxiliar.

## Evidência
Nas quatro suítes de provedores, 35 testes passaram. O teste de serviço real ficou desativado. O ensaio com App Server simulado verificou etapa, decisões, interrupção, identificador de sessão e modelo na retomada. Nenhum modelo foi baixado. A capacidade efetivamente alocada pelo serviço local ainda requer homologação.

## Regras sob vigilância
W001 (local · `_reversa_forward/009-ollama/regression-watch.md`)

## Fontes
Requisitos (local · `_reversa_forward/009-ollama/requirements.md`), impacto (local · `_reversa_forward/009-ollama/legacy-impact.md`), ações (local · `_reversa_forward/009-ollama/actions.md`) e execução (local · `_reversa_forward/009-ollama/progress.jsonl`).
