# Edição de código por padrão em projetos locais

**001-edicao-local** · 2026-12-18 · Cenário de legado

## Vigência

Vigente desde 2026-12-18.

## Resumo da entrega

Ao criar ou abrir deliberadamente um projeto local sem política de edição, a pessoa pode editar arquivos dentro da pasta autorizada sem confirmar cada arquivo. A varredura e a restauração da janela não concedem acesso. A permissão não inicia tarefas nem dispensa confirmações operacionais ou de deploy.

O formato v1 não distingue o antigo bloqueio automático de uma recusa do dono. Por isso, a migração automática exige ausência confirmada do arquivo. Bloqueios gravados e listas de caminhos permanecem intactos. Para rever uma restrição, use **Ambiente e produção → Permissão de edição**.

As 20 ações foram concluídas no checkout. A [regra de abertura com Git](bug-BUG-20261219-OMHD-v001.md#regra-de-abertura) complementa esta decisão. Consulte os [resultados da versão 0.2.3](../adendo-0.2.3.md#validação-final-no-windows).

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| [architecture.md](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | regra-alterada | workspace.js identifica a abertura pelo formulário, pela lateral ou por vínculo local, inclusive quando o cadastro já está em memória. |
| [architecture.md](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | regra-nova | main.cjs valida cadastro e pasta e protege sessões e aprovações em andamento. |
| [architecture.md](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | regra-nova | preload.cjs expõe open-edit-policy pela chave do projeto. |
| [domain.md](../domain.md#regras-confirmadas-na-fonte) | Regras confirmadas na fonte · R09 | regra-alterada | edit-policy.cjs permite edição por omissão na criação e só grava o padrão na abertura se a revisão continuar ausente. |
| [architecture.md](../architecture.md#fronteiras-de-integração) | Fronteiras de integração | regra-alterada | O gravador auxiliar de projects.cjs recusa raiz redirecionada, atalhos e arquivos com múltiplos vínculos físicos. |
| [architecture.md](../architecture.md#pontos-de-manutenção) | Pontos de manutenção | regra-nova | edit-policy.test.cjs verifica decisões explícitas, reabertura, conflitos e bloqueios ambíguos. |
| [architecture.md](../architecture.md#pontos-de-manutenção) | Pontos de manutenção | componente-novo | edit-policy-ui.test.cjs exercita os eventos da janela e a ponte em ambiente simulado. |
| [architecture.md](../architecture.md#pontos-de-manutenção) | Pontos de manutenção | regra-nova | contracts.test.cjs verifica duas escritas internas e a recusa de destinos externos e vínculos inseguros. |

## Regras sob vigilância

- W001 (local · `_reversa_forward/001-edicao-local/regression-watch.md`)

## Fontes

- (local · `_reversa_forward/001-edicao-local/requirements.md`)
- (local · `_reversa_forward/001-edicao-local/actions.md`)
- (local · `_reversa_forward/001-edicao-local/legacy-impact.md`)
- (local · `_reversa_forward/001-edicao-local/regression-watch.md`)
- (local · `_reversa_forward/001-edicao-local/progress.jsonl`)
