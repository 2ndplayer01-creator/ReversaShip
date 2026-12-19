# 007-claude-api · Claude pela API oficial · 2026-12-18 · legado

## Vigência
Vigente desde 2026-12-18.

## Resumo da entrega
8 ações concluídas. Claude exige conta de API explícita e sessão vinculada.

## Impacto por artefato da extração
| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [Arquitetura](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | regra-alterada | Claude exige conta de API explícita e sessão vinculada. |
| [Domínio](../domain.md#regras-confirmadas-na-fonte) | R06 | regra-nova | A seleção de outra conta durante uma tarefa não substitui a identidade da conversa original. |

## Operação e retomada
Veja [Contas conectadas](p2-claude.md). Esta decisão substitui a orientação sobre Claude da 006. A integração usa [Messages](https://platform.claude.com/docs/en/api/messages/create), [modelos](https://platform.claude.com/docs/en/api/models/list) e [ferramentas do cliente](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview) via fetch nativo. A chave passa pelo campo protegido, preload e IPC específico. O processo principal a envia em x-api-key para a origem fixa, sem redirecionamento. O estado público recebe apenas id, nome, tipo e provedor. A chave e o histórico de mensagens usam [safeStorage](https://www.electronjs.org/docs/latest/api/safe-storage) com vínculos distintos. A falta do cofre impede o uso. Eventos visíveis da tarefa continuam no histórico normal do aplicativo.

O host local oferece etapas, arquivos e a atualização cadastrada quando disponível. O usuário decide gravações e o verificador nativo continua obrigatório. O executor não oferece terminal, imagens ou comandos arbitrários. Perguntas, respostas, pausa, cancelamento e retomada passam por Sessions. O identificador local associa projeto, pasta, tarefa, provedor, conta e modelo ao histórico cifrado. Não há repetição automática de POST.

## Evidência e limites
Testes com transporte e cofre fictícios verificaram registro no cartão, clique confiável, ausência de chave em rascunhos, snapshots públicos, eventos, argv e ambiente, recusa de troca de conta, erros, cancelamento e retomada inclusive após fechar o adaptador. A proteção do sistema operacional e a janela real não foram homologadas. Não houve geração real, instalação ou publicação.

## Regras sob vigilância
W001 (local · `_reversa_forward/007-claude-api/regression-watch.md`)

## Fontes
Requisitos (local · `_reversa_forward/007-claude-api/requirements.md`), impacto (local · `_reversa_forward/007-claude-api/legacy-impact.md`), ações (local · `_reversa_forward/007-claude-api/actions.md`) e execução (local · `_reversa_forward/007-claude-api/progress.jsonl`).
