# MCP local do ReversaShip

O MCP permite que um cliente compatível converse com o ReversaShip no mesmo computador. Vem **desligado**. Quando habilitado, o aplicativo escuta somente em `127.0.0.1`, exige um token e só dá acesso ao projeto escolhido na configuração. Não abre um túnel e não publica uma porta na rede.

O cliente MCP é um **operador externo**: descobre as rotas, encaminha o pedido ao ReversaShip e acompanha a tarefa. Quem executa o trabalho é o Reversa, com a conta configurada no projeto. A autorização inicial e as decisões durante a execução ficam no aplicativo.

| Ferramenta | O que faz |
| --- | --- |
| `reversaship_projeto` | Mostra o nome do único projeto autorizado, sem revelar caminhos. |
| `reversaship_fluxos` | Lista as rotas que este MCP aceita e suas opções. |
| `reversaship_encaminhar` | Encaminha a rota e os campos aceitos. O aplicativo pede confirmação antes de iniciar ou abrir a preparação. |
| `reversaship_tarefas` e `reversaship_tarefa` | Listam tarefas nativas reconhecidas no projeto e mostram estados, pendências e eventos estruturados. |
| `reversaship_documentar` e `reversaship_status` | Atalho para iniciar a documentação assistida e consulta do pedido pelo identificador devolvido. |
| `reversaship_ajuda_resposta` | Abre **Me ajude a responder** para a pergunta atual que aceita ajuda. Mostra a sugestão só no app; não lê nem envia tua resposta. |

- **Documentar projeto (`documentar`)**: inicia o fluxo assistido depois que tu confirma. Pode levar profundidade e organização dentre as opções de `reversaship_fluxos`. Responde `iniciado_no_app`, não “documentação concluída”.
- **Revisar documentação, Consertar algo e Criar uma função**: abrem a preparação nativa, **sem iniciar o executor**. Conserto e função podem levar um `contexto` de até 600 caracteres. Se tu iniciar pelo app, esse texto pode preencher o primeiro campo de relato compatível. O campo é editável e só é enviado ao Reversa depois que tu clica em **Enviar**. Cancelar antes de iniciar não executa nada. Correção e função retornam um identificador; use `reversaship_status` para distinguir rascunho, início, pergunta pendente e resultado observado.

O MCP não assume a sessão de um agente interno, não envia respostas a aprovações e não aceita executar comandos ou publicar. Não expõe arquivos, conversas, logs, credenciais nem tarefas de outros projetos. Os identificadores são temporários e podem expirar, inclusive antes de reiniciar o aplicativo.

### Acompanhar uma tarefa por avisos

Na revisão local posterior à 0.2.3, o cliente pode acompanhar uma tarefa já iniciada. Verifique se o servidor anuncia `resources.subscribe` e se o cliente trata `notifications/resources/updated`. As oito ferramentas continuam disponíveis para quem só usa ferramentas. A inscrição não vem ativada com a conexão.

1. Em `resources/list`, relacione o campo `_meta["reversaship/tarefa"]` ao ID público de `reversaship_tarefas`. Escolha a URI exata do recurso. Um rascunho não iniciado ou uma execução ambígua não oferece vínculo.
2. Use `resources/subscribe` com essa URI e leia o estado inicial uma vez por `resources/read`. Compare `versao` com `_meta["reversaship/versao"]` do aviso. A URI e a versão identificam uma mudança. Não repita ações se a leitura inicial e o aviso coincidirem.
3. Os valores de `_meta["reversaship/evento"]` são `pergunta`, `concluida`, `falhou` e `interrompida`. Esses metadados são uma convenção do ReversaShip. O cliente que recebe apenas a URI pode ler o recurso quando ela mudar. Não há consulta periódica. A pergunta e qualquer aprovação continuam no aplicativo.
4. Se o canal de eventos HTTP cair, o SDK pode reabri-lo na mesma sessão. Se a ponte reiniciar, reconecte com autorização vigente, inscreva-se na mesma URI e confira o estado uma vez. Compare a versão com a última vista. Se o vínculo expirou, escolha explicitamente a tarefa de novo. Não encaminhe o pedido outra vez.
5. Use `resources/unsubscribe` para deixar de acompanhar. Sair do cliente não interrompe o trabalho. Em perda inesperada da execução, confira **Trabalho**, a etapa e o ponto salvo antes de decidir se deseja retomar. Uma revisão ou confirmação pendente continua obrigatória.

O servidor guarda vínculos em memória. Um novo processo do servidor pode invalidar as URIs. Sessões de observação são independentes, mas a credencial local autoriza o projeto e não identifica uma pessoa. Não compartilhe credencial ou cabeçalhos de sessão. Os avisos não são um histórico durável. Consulte os [limites e resultados da revisão](./_reversa_sdd/README.md#observação-mcp-013).

### Quando pedir ajuda para responder

Se houver uma **dúvida real** em uma pergunta de texto da tarefa, confira se `reversaship_status` retorna `ajuda.pergunta` e `ajuda.status: "pode_solicitar"`. Com a pergunta aberta em **Trabalho**, chame `reversaship_ajuda_resposta` com o `id` do pedido e a `pergunta` que acabou de aparecer. A ferramenta usa o modelo já configurado em **Me ajude a responder**, sem ler o teu rascunho ou incluir instruções livres do agente. Só o estado volta ao cliente; a sugestão fica no aplicativo e tu decide se quer usá-la ou enviar uma resposta.

Não peça ajuda ao consultar status, quando a informação já estiver clara ou quando a pergunta já tiver sido consultada. É **uma tentativa por pergunta**. Se ainda faltar definição, diga à pessoa qual decisão está pendente e onde responder, em vez de chamar o modelo de novo. Aprovações, arquivos, comandos e perguntas sensíveis não entram nesse fluxo. Se o identificador ficou velho ou a pergunta mudou, consulte o estado atual sem tentar adivinhar a resposta.

## Peça ao seu agente pra instalar o MCP

> Instale o MCP local do ReversaShip no meu cliente de IA, só pro projeto **[nome]**. Confirme comigo a pasta e teste consultando o projeto, sem iniciar tarefas.

O pedido é pro agente que consegue atuar **neste computador** e configurar um cliente MCP local. Ele prepara a conexão; tu não precisa copiar comando pro terminal. Se o ReversaShip estiver aberto, combina com o agente quando reabrir. A configuração não encerra o app à força.

### Guia técnico para o agente

Use a [receita de instalação do agente](mcp-agent-setup.json) do mesmo código confiável do ReversaShip **0.2.2 ou mais recente**. Antes de fazer alterações:

1. Confira que o projeto já está cadastrado no ReversaShip e confirme com o proprietário o caminho absoluto exato. Não abra acesso a uma pasta pai, a todos os projetos ou a outro cliente.
2. Localize o helper `desktop/mcp-install.cjs`. No Windows instalado ele fica em `resources/app/desktop` ao lado do pacote do aplicativo. No Linux, use o helper no código correspondente com as dependências instaladas ou no conteúdo extraído de um AppImage oficial com o checksum conferido. Mantenha o helper e as dependências no lugar enquanto a conexão for usada.
3. Use **Node.js 24 instalado no computador** para rodar o helper. É requisito desta configuração do MCP, não do app desktop. Se não houver Node ou acesso à configuração do cliente, informe o bloqueio; não instale dependência global nem tente contornar permissões.
4. Rode a operação `install` da receita com `--project` e `--confirm-project` apontando para a mesma pasta autorizada. O helper usa o perfil local do ReversaShip; só use `--profile` se o proprietário escolheu um perfil fora do padrão. Não substitua uma conexão que aponta para outro projeto ou sobrescreva uma entrada diferente no cliente.
5. Use o objeto `client` devolvido para registrar o MCP `reversaship` no cliente local selecionado. Copie os argumentos como lista, sem colar o token ou modificar outros MCPs. O Codex local é compatível com a configuração stdio; o agente pode usar a entrada `client.codex_register` da receita. Em outros clientes, use o mecanismo de registro MCP local que eles realmente oferecem.
6. Abra o projeto autorizado no aplicativo e use o cliente para listar ferramentas e chamar `reversaship_projeto`. Só diga que conectou se o resultado confirmar o projeto. Se o cliente não recarrega MCPs na sessão existente, peça uma nova sessão. Se já havia uma ativação temporária por variável de ambiente, reabra o ReversaShip pelo atalho normal, sem esse override.

O helper salva uma credencial no perfil local do aplicativo. A conexão usa somente `127.0.0.1`; a credencial não entra na configuração do cliente nem na resposta do instalador. Não faça cópia da credencial, não abra porta externa e não configure túnel. Cada execução que muda o projeto ainda depende da confirmação no ReversaShip.

Para desativar, peça ao agente: “Desligue o MCP local do ReversaShip só neste projeto.” O helper pede de novo o caminho exato. Nesta revisão, a ausência ou troca da configuração instalada bloqueia o acesso na próxima verificação, inclusive antes de enviar um aviso. Encerre e reabra o ReversaShip para desligar o servidor local. Se autorizado, o agente pode remover do cliente só a entrada que comprovadamente corresponde a esta instalação.

**Validação:** a configuração foi exercitada com um cliente MCP local por stdio e o registro do Codex CLI foi conferido em perfil isolado. Isso não implica que outro cliente aceite a conexão ou que uma Dot pessoal consiga instalá-la a partir da nuvem.

## ChatGPT e Dot

Clientes locais compatíveis podem conectar diretamente. Um assistente que roda na nuvem não acessa o `127.0.0.1` do teu computador por padrão. O ChatGPT documenta [conexões com servidores MCP remotos](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt), sujeitas ao cliente, plano e permissões disponíveis. O ReversaShip não instala túnel nem configura integração com Dot automaticamente, e essa conexão com uma Dot pessoal não foi validada. Não exponha a porta local publicamente.
