# P2 item 8 · Ollama local

18/12/2026 · Pedido personalizado · [Integrações](../integracoes/requirements.md)

## Escolher e usar

Inicie o Ollama em `127.0.0.1:11434`. Na Casa de máquinas, abra Modelo do projeto, escolha **Ollama · Neste computador**, selecione um modelo e salve. A escolha vale para novos trabalhos. Para atualizar a lista, use Recarregar modelos. O aplicativo não instala modelos nem oferece URL, login ou troca automática de provedor.

O seletor consulta [GET /api/tags](https://docs.ollama.com/api/tags) e [POST /api/show](https://docs.ollama.com/api-reference/show-model-details). Exige nome com tag, descarta indicações de modelo remoto inclusive nos metadados de aliases e verifica novamente antes de cada turno. A execução exige `completion`, `tools` e contexto declarado de pelo menos 65.536 tokens. Configure o serviço com esse contexto ou maior. A capacidade declarada não garante o tamanho efetivamente alocado. Imagens exigem `vision`. Serviço parado, modelo removido, resposta incompatível ou seleção remota interrompem a operação.

## Caminho do trabalho

O [perfil de provedor do Codex documentado pelo Ollama](https://docs.ollama.com/integrations/codex) usa `wire_api="responses"` e base local `http://127.0.0.1:11434/v1`. O ReversaShip passa essa configuração ao Codex App Server por processo, sem executar lançadores que possam baixar modelos. Usa perfil separado, pasta do projeto, sandbox de escrita no workspace e aprovações pela pessoa sob demanda. O shell é desativado. A ferramenta `reversaship_arquivos` usa a política vigente do projeto. As etapas e aprovações seguem o executor existente.

O app verifica modelo, provedor e identificador na retomada. A sessão passa por `thread/start` ou `thread/resume`, `turn/start`, eventos e resultado estruturado. O cancelamento envia `turn/interrupt` com os identificadores daquele turno e conversa. Uma resposta sem o formato exigido gera erro. A troca de perfil ChatGPT não se aplica ao Ollama.

Em **Sugestões de resposta** e **Interpretação de perguntas**, use o modelo da tarefa ou selecione Ollama em Configurar. Essas consultas usam apenas [POST /api/chat com esquema JSON](https://docs.ollama.com/capabilities/structured-outputs), sem ferramentas. Uma preferência externa não recebe o conteúdo de uma tarefa local. Para evitar esse conflito selecione a opção herdada ou um modelo local. Mantenha o serviço de loopback sob seu controle. A classificação local depende das informações que ele fornece.

## Evidências e limites

- Em Windows, com 49,77 GB livres antes do download, o ensaio usou o ZIP oficial Ollama 0.40.24 verificado por SHA-256 e apenas [qwen3.5:0.8b](https://ollama.com/library/qwen3.5:0.8b). O serviço temporário usou nuvem desligada, armazenamento separado e contexto 65.536. O servidor parou e os arquivos temporários foram removidos.
- Os cinco testes em `test/ollama.test.cjs` passaram com `RS_OLLAMA_SMOKE=qwen3.5:0.8b`. Quatro simularam seletor, catálogo, serviço indisponível, modelo ausente, remoto ou sem ferramentas, chat estruturado, andamento, retomada e interrupção. O quinto executou `Sessions.run` em pasta descartável pelo Codex do app. A sessão emitiu `busy → completed (LOCAL_OK) → idle` para um pedido sem ferramentas. A consulta auxiliar real também retornou `LOCAL_OK`. Sem a variável, o teste real fica desligado.
- A regressão sem os cenários gráficos teve 356 aprovações, duas omissões e uma falha MCP por STDIO com NODE_PATH. Com uma junção temporária para as mesmas dependências, o grupo MCP, executores, Antigravity e Ollama passou com 29 aprovações e uma omissão do ensaio real. A junção foi removida.
- A suíte gráfica desktop e o cenário MCP com Electron ficaram sem validação por falta de playwright-core nas dependências do app. O seletor foi exercitado em DOM simulado. Retomada, interrupção e progresso foram simulados. O ensaio real não valida edição de arquivos, tarefas complexas, Linux ou a qualidade geral do modelo pequeno.

A documentação permanece no nível completo. O estado histórico ainda aponta fases pendentes. O plano, a função ativa 002 e seus arquivos de retomada foram preservados.
