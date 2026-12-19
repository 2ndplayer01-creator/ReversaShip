# MCP do ReversaShip: operador externo

## Princípio

A interface dá um lugar ao trabalho: mostra o projeto, o fluxo, as decisões, o estado e o resultado. O MCP poupa os cliques de levar um pedido até esse lugar, sem roubar da interface a função de mostrar e explicar o trabalho. Ele é um operador externo; o Reversa e seus agentes continuam sendo os executores. A Casa de Máquinas segue como ponto de acompanhamento.

## Contrato de uma rota

1. **Identificar.** Um cliente compatível só descobre o projeto autorizado e as rotas que aquela conexão oferece. A integração local começa desligada.
2. **Encaminhar.** Use uma rota estruturada e específica. Não trate toda intenção como pedido genérico. Mantenha o contexto visível. Se o proprietário iniciar correção ou função, leve o texto para o campo de relato compatível sem enviar a resposta automaticamente.
3. **Respeitar aprovações.** Quando a ação exigir uma decisão, use o fluxo de confirmação do próprio ReversaShip. Uma sugestão do cliente não é autorização.
   - Diante de dúvida real em pergunta de texto elegível, peça **Me ajude a responder** uma única vez, pela pergunta atual do pedido. Não consulte ao acompanhar status nem quando a resposta já estiver clara. Se continuar em dúvida, informe à pessoa a decisão pendente e onde responder. O modelo não recebe o rascunho da pessoa por essa rota e não responde automaticamente.
4. **Devolver estado verificável.** Diferencie rascunho aberto, solicitação recebida, aguardando decisão, execução e resultado. Não informe uma conclusão que o app não registrou. Os identificadores opacos podem expirar antes de o app reiniciar.
5. **Limitar a exposição.** A consulta de estado não é exportação de arquivos, transcrições, segredos ou credenciais. Não ofereça terminal, publicação ou acesso genérico a operações externas.

## Observação de trabalho iniciado

Siga o [contrato de inscrição local](mcp-local.md#acompanhar-uma-tarefa-por-avisos) se houver suporte no cliente e no servidor. Observe apenas a URI escolhida. Um aviso de pergunta orienta a pessoa a responder em Trabalho. Não peça ajuda, não aprove e não inicie outra tarefa como consequência do aviso. Ao perder a conexão, confira a mesma identidade e a versão do evento antes de apresentar uma pendência. Uma pausa, uma espera por decisão ou uma desconexão do cliente não justificam anunciar interrupção.

## Critérios de entrega

| Prioridade | Resultado esperado |
| --- | --- |
| 1 · Operar a prateleira | Descobrir o projeto e as rotas nativas. Encaminhar documentação após confirmação e abrir rascunhos de correção e função com contexto. |
| 2 · Provar com um caso realista | “A calculadora tá somando errado” chega em **Consertar algo**. Antes de aprovação, não roda nada; depois, o app e o cliente mostram estados coerentes. Negativa e cancelamento não iniciam execução. |
| 3 · Entregar a versão | Revisar documentação pelo ReversaShip e gerar Windows x64 e Linux x64 do mesmo commit. Verificar nomes, hashes, comprovantes e anexos antes de publicar. |
| 4 · Validar a entrada sem ajuda do autor | Um usuário abre no Linux e tenta o primeiro fluxo. Separadamente, testar instalar, conectar e encaminhar um pedido com uma Dot pessoal autorizada antes de anunciar compatibilidade com ela. |
| 5 · Evoluir por fluxo | Expandir apenas quando a rota tiver descrição, entrada, autorização, estado e teste próprios. Não substituir os agentes do Reversa. |

Para as ferramentas já disponíveis, consulte o [guia de MCP local](mcp-local.md).
