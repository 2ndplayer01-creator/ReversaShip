<p align="center">
  <img src="app/icon.png" alt="Ícone do ReversaShip" width="96">
</p>

<h1 align="center">ReversaShip</h1>

<p align="center"><strong>Do “por onde eu começo?” ao projeto entregue.</strong></p>

<p align="center">
  <a href="#downloads"><strong>Downloads</strong></a> · <a href="#se-tu-pulou-a-023-começa-por-aqui">Novidades da 0.2.3</a> · <a href="#o-que-muda-na-024">Novidades da 0.2.4</a> · <a href="CHANGELOG.md">Notas de versão</a> · <a href="#rodar-pelo-código">Rodar pelo código</a>
</p>

O ReversaShip é um app de desktop pra trabalhar com o [Reversa, de Sandeco Macedo](https://github.com/sandeco/reversa). Tu acompanha os agentes na **Casa de Máquinas** e revisa a entrega antes de enviar.

## O que mudou desde a 0.2.2

### Se tu pulou a 0.2.3, começa por aqui

Estas novidades estrearam na [0.2.3](https://github.com/2ndplayer01-creator/ReversaShip/releases/tag/v0.2.3) e continuam na 0.2.4.

- **Tutorial com a calculadora.** Em **Ajuda → Tutorial**, tu passa por documentação, correção, nova função e entrega com dados fictícios, sem mexer nos teus projetos nem conectar a servidores.
- **Contas e modelos.** Configura o acesso em **Contas conectadas** e escolhe o modelo da tarefa na **Casa de Máquinas**. O Codex é a opção mais testada pra começar.
- **Documentação e Git.** O app reconhece a documentação que já existe, respeita as regras de edição salvas e evita que a própria configuração local bloqueie uma atualização pelo Git.
- **Atualização pelo app.** Quando há uma versão compatível mais nova, o ReversaShip te avisa. Tu escolhe quando instalar. Se tu tá na 0.2.3 e quer testar a atualização pra 0.2.4, usa esse aviso sem baixar o instalador manualmente.

### O que muda na 0.2.4

- **Importação do GitHub.** Em **Iniciar projeto**, cola a URL ou escolhe um repositório da conta conectada. O app prepara a cópia numa pasta nova ou vazia antes de abrir. Também dá pra criar ou reutilizar um fork de um projeto público compatível.
- **Projetos com Git.** Confere a raiz, a branch e os remotos antes de vincular. Vincular não envia teu código. O primeiro envio de um projeto novo ainda exige um repositório vazio.
- **Avisos pelo MCP.** Um cliente autorizado pode te avisar quando uma tarefa já iniciada tem uma pergunta, termina, falha ou é interrompida. Ele não responde nem aprova nada por ti. Depois de reiniciar a ponte, refaz a inscrição.
- **Tutorial e Vercel.** A calculadora continua no centro do tutorial, agora com exemplos fictícios de GitHub e MCP. O guia opcional da Vercel em **Ambiente e produção** não faz login, não envia código e não inicia um deploy automático.
- **Correções.** Aprovações simultâneas pelo MCP ficam separadas, interrupções do Antigravity deixam de aparecer como conclusões e a busca na documentação destaca a linha certa até em blocos de código.

## Downloads

| Sistema | Pacote | Verificação |
| --- | --- | --- |
| Windows x64 | [Instalador .exe](https://github.com/2ndplayer01-creator/ReversaShip/releases/download/v0.2.4/ReversaShip.Setup.0.2.4.exe) | [SHA-256](https://github.com/2ndplayer01-creator/ReversaShip/releases/download/v0.2.4/ReversaShip.Setup.0.2.4.exe.sha256) |
| Linux x64 | [AppImage](https://github.com/2ndplayer01-creator/ReversaShip/releases/download/v0.2.4/ReversaShip-0.2.4-linux-x64.AppImage) | [SHA-256](https://github.com/2ndplayer01-creator/ReversaShip/releases/download/v0.2.4/ReversaShip-0.2.4-linux-x64.AppImage.sha256) |

O instalador Windows não tem assinatura digital. Antes de abrir, compara o SHA-256 do teu download com o arquivo de verificação correspondente. No Windows, usa `Get-FileHash .\ReversaShip.Setup.0.2.4.exe` no PowerShell. No Linux, usa `sha256sum ReversaShip-0.2.4-linux-x64.AppImage` e, se o valor conferir, dá permissão de execução com `chmod +x ReversaShip-0.2.4-linux-x64.AppImage`.

Na primeira abertura, os projetos ficam em `C:\Projetos` no Windows e `~/Projetos` no Linux. Se tu já escolheu outra pasta, ela é preservada.

## Do projeto à entrega

1. **Entenda o que já existe.** Navegue pela documentação por assunto ou por pasta, pesquise e consulte os diagramas.
2. **Acompanhe o trabalho.** Escolha um fluxo, como corrigir um bug ou criar uma função, e veja na **Casa de Máquinas** em que etapa os agentes estão e o que precisa da tua decisão.
3. **Revise antes de enviar.** Confira o plano de atualização antes de ativar uma versão por SSH. A [produção local com túnel](producao-local-publica.md) é separada, experimental e vem desligada.

### Conexões de IA

**Contas conectadas** é o ponto de partida. Na **Casa de Máquinas**, escolha o modelo da tarefa. A interpretação de perguntas e a sugestão de respostas podem usar modelos próprios, sem mudar o modelo escolhido para executar o trabalho.

- **Recomendado para começar:** Codex, com modelos da OpenAI, é a conexão mais testada na interface e a referência dos fluxos do app. É onde esperamos a experiência mais estável.
- **Ollama** roda localmente, sem troca automática para um serviço na nuvem.
- **Claude** usa a API oficial da Anthropic, não a assinatura Claude. Pode gerar cobrança por uso.
- **OpenRouter** usa a conexão e o modelo selecionados. **Google Antigravity** gerencia conta e cota na própria CLI; o ReversaShip confere o modelo escolhido.

**Em experimentação:** Claude, OpenRouter e Google Antigravity. Essas conexões foram verificadas em simulação, sem inferência real nesses serviços.

**A escolha do modelo faz diferença.** Modelos mais capazes de raciocinar, lidar com contextos longos e usar ferramentas tendem a entregar resultados melhores no ReversaShip, principalmente em tarefas complexas. Ollama foi exercitado numa tarefa local real. Veja a [matriz de evidências](_reversa_sdd/adendo-0.2.3.md#matriz-de-evidências).

**O que pode variar:** dependendo do modelo, os recursos de IA da interface podem apresentar comportamentos inesperados e a execução de tarefas pode falhar.

## Conectar uma IA por MCP

O MCP é opcional e local. Ele permite que um cliente compatível encaminhe pedidos e acompanhe o estado do projeto autorizado; não dá acesso direto a arquivos ou terminal nem publica versões. A conexão vem desligada. Para começar, peça ao teu agente:

> Instale o MCP local do ReversaShip no meu cliente de IA, só pro projeto **[nome]**. Confirme comigo a pasta e teste consultando o projeto, sem iniciar tarefas.

[Guia de instalação para o agente](mcp-local.md)

## Rodar pelo código

Com Git e Node.js 24:

```bash
git clone https://github.com/2ndplayer01-creator/ReversaShip.git
cd ReversaShip
npm ci
npm start
```

| Quero… | Consulte |
| --- | --- |
| Rodar os testes completos no Windows | `npm test` · [Guia Medallion](test/MEDALLION.md) |
| Gerar um pacote para o meu sistema | `npm run dist` · [Guia de empacotamento](manutencao.md) |
| Entender como o app funciona | [Documentação técnica](_reversa_sdd/README.md) · [Notas de versão e validação](CHANGELOG.md) |

## Créditos e comunidade

O **Reversa**, de **Sandeco Macedo**, conduz os fluxos e o trabalho dos agentes. O **ReversaShip** organiza essa operação no desktop.

[Licença MIT](LICENSE) · [Créditos e licenças de terceiros](CREDITOS.md) · [Conte o que funcionou ou onde travou](https://github.com/2ndplayer01-creator/ReversaShip/discussions)
