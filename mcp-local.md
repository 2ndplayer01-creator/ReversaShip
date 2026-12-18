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

### Quando pedir ajuda para responder

Se houver uma **dúvida real** em uma pergunta de texto da tarefa, confira se `reversaship_status` retorna `ajuda.pergunta` e `ajuda.status: "pode_solicitar"`. Com a pergunta aberta em **Trabalho**, chame `reversaship_ajuda_resposta` com o `id` do pedido e a `pergunta` que acabou de aparecer. A ferramenta usa o modelo já configurado em **Me ajude a responder**, sem ler o teu rascunho ou incluir instruções livres do agente. Só o estado volta ao cliente; a sugestão fica no aplicativo e tu decide se quer usá-la ou enviar uma resposta.

Não peça ajuda ao consultar status, quando a informação já estiver clara ou quando a pergunta já tiver sido consultada. É **uma tentativa por pergunta**. Se ainda faltar definição, diga à pessoa qual decisão está pendente e onde responder, em vez de chamar o modelo de novo. Aprovações, arquivos, comandos e perguntas sensíveis não entram nesse fluxo. Se o identificador ficou velho ou a pergunta mudou, consulte o estado atual sem tentar adivinhar a resposta.

## Conectar o Codex local no Windows

1. Abra o projeto-alvo no ReversaShip e escolha a conta e o modelo em **Casa de máquinas**. Em seguida, encerre o ReversaShip pelo ícone perto do relógio.
2. Em um PowerShell, rode o exemplo abaixo. Troque a pasta pelo caminho exato do projeto cadastrado. Se instalou o aplicativo em outro lugar, ajuste `$app`. O token é gerado nessa sessão e não precisa ser copiado nem colocado no repositório.

```powershell
$env:REVERSASHIP_MCP = '1'
$env:REVERSASHIP_MCP_PROJECT = 'C:\Projetos\Calculadora'
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
$env:REVERSASHIP_MCP_TOKEN = [Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+','-').Replace('/','_')
$app = Join-Path $env:LOCALAPPDATA 'Programs\ReversaShip\ReversaShip.exe'
Start-Process -FilePath $app
codex mcp add reversaship --url http://127.0.0.1:38760/mcp --bearer-token-env-var REVERSASHIP_MCP_TOKEN
codex
```

No código-fonte, com as dependências instaladas, é possível iniciar o app com `npm start` em outro terminal que herde as mesmas variáveis. Se a porta padrão estiver em uso, altere `REVERSASHIP_MCP_PORT` e use a mesma porta na URL do cliente. Para usar outro cliente local, configure Streamable HTTP e o cabeçalho `Authorization: Bearer <token>`. Não use o token em uma configuração compartilhada.

No aplicativo, mantenha o projeto aberto. No cliente, peça: “Usa o MCP do ReversaShip pra iniciar a documentação deste projeto.” No ReversaShip, confirme a janela de autorização e acompanhe em **Trabalho**. Se a tarefa fizer perguntas, responda ali. Para desligar o MCP, encerre o app e reabra pelo atalho normal, sem essas variáveis.

## Conectar no Linux

Abra e configure o projeto no ReversaShip, encerre o app e inicie pelo mesmo ambiente em que vai rodar o cliente:

```bash
export REVERSASHIP_MCP=1
export REVERSASHIP_MCP_PROJECT="$HOME/Projetos/Calculadora"
export REVERSASHIP_MCP_TOKEN="$(node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("base64url"))')"
./ReversaShip-0.2.1-linux-x64.AppImage &
codex mcp add reversaship --url http://127.0.0.1:38760/mcp --bearer-token-env-var REVERSASHIP_MCP_TOKEN
codex
```

Se estiver usando o código em vez do AppImage, substitua a linha que abre o AppImage por `npm start &`, na pasta do repositório. Os mesmos limites de acesso e confirmação se aplicam nos dois sistemas.

## ChatGPT e Dot

Clientes locais compatíveis podem conectar diretamente. Um assistente que roda na nuvem não acessa o `127.0.0.1` do teu computador por padrão. O ChatGPT documenta [conexões com servidores MCP remotos](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt), sujeitas ao cliente, plano e permissões disponíveis. O ReversaShip não instala túnel nem configura integração com Dot automaticamente, e essa conexão com uma Dot pessoal não foi validada. Não exponha a porta local publicamente.
