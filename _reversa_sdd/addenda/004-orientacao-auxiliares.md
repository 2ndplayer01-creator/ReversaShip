# P2 · Orientação compartilhada das auxiliares

004-orientacao-auxiliares · 18/12/2026 · [Integrações](../integracoes/requirements.md)

## Vigência

Vigente desde 18/12/2026. Complementa o [adendo OpenRouter 003](p2-openrouter.md).

## O que chega à consulta

O Reversa, de [Sandeco Macedo](../../CREDITOS.md), define os papéis e etapas. O [catálogo local](../../desktop/reversa-guide.json) sintetiza reversa-agents-help, descrições e metadados das 78 skills instaladas com o Reversa 1.3.7. Ao atualizar o motor, conferir os nomes, papéis, phase e stage com as fontes. A indicação genérica “qualquer” não identifica uma etapa.

A [busca compartilhada](../../desktop/reversa-guidance.cjs) acrescenta referenciaReversaSomenteLeitura aos dados da própria consulta. Usa a skill da tarefa como origem e a pergunta validada pela sessão. Sem agente explícito, considera apenas uma etapa aberta no turno até aquela pergunta. O título só identifica uma etapa quando corresponde ao catálogo, ignorando caixa, espaços externos e acentos. O texto livre do título não é enviado como referência.

Por exemplo, Scout em reconhecimento situa o inventário de dependências. Reviewer em revisão situa a confiança das evidências e a validação humana. Etapas incompatíveis são omitidas. Com apenas a origem conhecida, o papel fica identificado como sendo da origem. Sem correspondência, o campo é omitido. A redação anterior à sessão permanece sem contexto de tarefa.

## Limites

A classificação mantém kind e quotes e a validação literal. A ajuda preserva orientacao e sugestao, índices para escolhas e o modo de explicação. A pessoa continua responsável pela decisão e pelo envio. A referência não aciona ferramentas, leitura de caminhos, troca de conta ou nova chamada. As instruções gerais e de cada provedor, a interface e o motor permanecem intactos.

## Evidências locais e retomada

Com NODE_PATH da instalação do ReversaShip, as suítes reversa-guidance, answer-help, interpreter, claude-auxiliary, openrouter e ollama tiveram 43 aprovações no sandbox e uma aprovação isolada fora dele para a junção temporária bloqueada por EPERM. O ensaio real do Ollama ficou desativado. Sem rede, clone, VM, conta real ou publicação.

Os testes cobrem dois especialistas, dados ausentes e desconhecidos, etapas paralelas e encerradas, referência curta, contratos, contagem de chamadas e equivalência dos dados entre provedores simulados. Conferência local das 78 entradas contra os metadados instalados. Git diff HEAD para caminhos *mcp* vazio.

A 004 tem cinco ações fechadas em _reversa_forward/004-orientacao-auxiliares/. A 002 permanece pausada em coding-em-progresso e a 003 conserva seus arquivos e adendo. Nível completo preservado, sem nova extração.
