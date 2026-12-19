# Permissões por ação

🟢 CONFIRMADO na interface e nos manipuladores. Não foi identificado cadastro de papéis RBAC próprio. A matriz distingue quem decide e onde o controle ocorre.

| Ação | Decisão da pessoa | Controle local | Dependência externa |
|---|---|---|---|
| Exibir projetos | Seleção e salvamento | IDs e árvore filtrada | Nenhuma |
| Editar arquivos preexistentes | Bloquear, limitar ou liberar projeto | Revisão da política, caminhos relativos e validação nativa | Permissões do sistema |
| Responder | Resposta associada à pergunta | Identidade, revisão e estado pendente | Sessão para incorporar |
| Arquivar | Trabalho elegível selecionado | canArchive e vínculos ativos | Nenhuma para a projeção |
| Descartar backup | Confirmação nativa individual | Integridade, ociosidade e revalidação | Lixeira do sistema |
| Revisar documentação para uma função | Confirmar tarefa e conteúdo | Nova leitura na aprovação e no uso | Nenhuma |
| Receber avisos MCP | Autorizar o projeto e inscrever o cliente | Sessão, URI e tarefa iniciada | Cliente compatível |
| Vincular, clonar ou criar fork | Confirmar a prévia da operação | Ticket de uso único, pasta e estado conferidos | GitHub, leitura ou escrita conforme ação |
| Ativar túnel local | Confirmar versão e endereço | Serviço isolado, porta, ticket e nova verificação | Cloudflare configurado |
| Atualizar o desktop | Aceitar a versão oferecida | Ociosidade e integridade do pacote | Distribuição e sistema compatíveis |
| Enviar para GitHub | Conta e alvo confirmados | Identidade, branch e revisão rechecadas | Conta com escrita |
| Entregar ou atualizar | Destino e operação autorizados | Exclusividade, teste, plano e estado da operação | Git, SSH e ambiente previsto |

A janela chama métodos do preload. O processo principal valida a origem. A escolha de modelo não libera escrita nem publicação. A política de edição é administrada pelo usuário. Nenhuma dessas autorizações foi exercida nesta análise.
