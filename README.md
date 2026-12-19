<p align="center">
  <img src="app/icon.png" alt="Ícone do ReversaShip" width="96">
</p>

<h1 align="center">ReversaShip</h1>

<p align="center"><strong>Do “por onde eu começo?” ao projeto entregue.</strong></p>

<p align="center">
  <a href="https://github.com/2ndplayer01-creator/ReversaShip/releases/latest"><strong>Baixar para Windows ou Linux</strong></a>
  · <a href="CHANGELOG.md">Notas de versão</a>
  · <a href="#rodar-pelo-código">Rodar pelo código</a>
</p>

O ReversaShip é um app de desktop para trabalhar com o [Reversa, de Sandeco Macedo](https://github.com/sandeco/reversa). Abra ou crie um projeto, entenda o código, acompanhe os agentes na **Casa de Máquinas** e revise a entrega antes de enviar. Sem precisar coordenar tudo pelo terminal.

## Comece do teu jeito

| Se tu quer… | Faz assim |
| --- | --- |
| **Instalar ou atualizar no Windows x64** | Na [página de downloads](https://github.com/2ndplayer01-creator/ReversaShip/releases/latest), baixe o **ReversaShip Setup (.exe)** e execute por cima da versão anterior. Não precisa desinstalar. |
| **Abrir no Linux x64** | Baixe o **AppImage** na mesma página, dê permissão de execução e abra o arquivo. Em um terminal: `chmod +x ReversaShip-*-linux-x64.AppImage`. |
| **Conhecer o app sem mexer nos teus projetos** | Abra **Ajuda → Tutorial**. A calculadora de exemplo passa por documentação, correção, nova função e entrega com dados fictícios e sem se conectar a servidores. |

Na primeira abertura, a pasta padrão dos projetos é `C:\Projetos` no Windows e `~/Projetos` no Linux. Se tu já escolheu outra pasta, ela é preservada. Os downloads têm checksums SHA-256. O instalador Windows não tem assinatura digital; os relatórios do VirusTotal ficam nas notas da versão.

## Novidades da 0.2.4

- **Importar do GitHub:** em **Iniciar projeto**, cole a URL ou selecione um repositório de uma conta conectada. O app clona em uma pasta nova ou vazia e abre o projeto. Para projetos públicos de terceiros, também dá pra criar ou reutilizar um fork.
- **Usar o Git que já existe:** veja a raiz, a branch e os remotos antes de vincular. Vincular não envia código; o primeiro envio de um projeto novo continua reservado a repositórios vazios.
- **Acompanhar pelo MCP:** clientes autorizados podem receber avisos de tarefas em andamento, sem aprovar nem responder por ti.
- **Tutorial e Vercel:** a jornada da calculadora continua igual, com explicações das novas funções. O guia opcional da Vercel fica em **Ambiente e produção** e não conecta contas nem faz deploy.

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
