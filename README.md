# ReversaShip

**Candidata local 0.2.3** · [Mudanças e conexões de IA](_reversa_sdd/adendo-0.2.3.md) · [Auditoria dos testes, evidências e pendências](_reversa_sdd/adendo-0.2.3.md#auditoria-medallion). Veja a [validação final no Windows](_reversa_sdd/adendo-0.2.3.md#validação-final-no-windows) e o [tutorial de 84 passos](_reversa_sdd/adendo-0.2.3.md#tutorial-interativo). Os links de download e o exemplo de Linux abaixo continuam referentes à versão publicada.

**Do “por onde eu começo?” ao projeto entregue.**

Crie um projeto do zero ou abra um que já existe. Documente o código, acompanhe os agentes na **Casa de Máquinas** e prepare a próxima entrega sem coordenar tudo pelo terminal.

[**⬇️ Baixar para Windows ou Linux**](https://github.com/2ndplayer01-creator/ReversaShip/releases/latest) · [**Rodar pelo código**](#rodar-pelo-código) · [**Conectar uma IA por MCP**](#conectar-uma-ia-por-mcp)

## Comece do teu jeito

| Você quer… | Como começar |
| --- | --- |
| **Instalar no Windows x64** | Na [página da versão](https://github.com/2ndplayer01-creator/ReversaShip/releases/latest), baixe e abra o **ReversaShip Setup (.exe)**. Ele também atualiza uma instalação anterior, sem precisar desinstalar. |
| **Rodar no Linux x64** | Baixe o **AppImage** na mesma página, dê permissão de execução e abra o arquivo. |
| **Usar sem instalador** | Clone o repositório e rode o [mesmo código nos dois sistemas](#rodar-pelo-código). |

Na primeira abertura, o padrão de projetos é `C:\Projetos` no Windows e `~/Projetos` no Linux. Se tu já escolheu outra pasta, ela é preservada. Os checksums SHA-256 ficam junto dos arquivos. O instalador do Windows não tem assinatura digital.

No Linux, se preferir abrir pelo terminal:

```bash
chmod +x ReversaShip-0.2.2-linux-x64.AppImage
./ReversaShip-0.2.2-linux-x64.AppImage
```

## O que dá pra fazer

- **Entender uma base existente.** Gere documentação, navegue por assunto ou pasta e consulte diagramas sem perder o fio.
- **Ver o trabalho dos agentes.** Escolha um fluxo, como corrigir um bug ou criar uma função, e acompanhe as etapas e decisões pela Casa de Máquinas.
- **Preparar a entrega.** Revise o que será enviado por SSH antes de ativar uma versão. A [produção local com túnel](producao-local-publica.md) é uma função separada, experimental e desligada por padrão.

**Primeira vez?** Abra **Ajuda → Tutorial**. A calculadora de exemplo passa por documentação, correção, nova função e deploy sem tocar nos teus projetos. Acompanha os agentes na Casa de Máquinas e vê o cursor abrir a calculadora numa janela menor, sem sair da tela. Os testes local e no servidor são fictícios. Quando quiser trabalhar com arquivos reais, vá em **Iniciar projeto** e conecte tua conta de IA em **Contas conectadas**.

## Conectar uma IA por MCP

**Peça ao seu agente pra instalar o MCP do ReversaShip.**

> Instale o MCP local do ReversaShip no meu cliente de IA, só pro projeto **[nome]**. Confirme comigo a pasta e teste consultando o projeto, sem iniciar tarefas.

O agente precisa ter acesso a este computador e a um cliente MCP local compatível. [**Guia de instalação para o agente →**](mcp-local.md)

Um cliente MCP local compatível pode descobrir rotas, encaminhar pedidos e acompanhar o estado das tarefas no projeto que tu autorizou. **Documentar projeto** pode iniciar após confirmação no ReversaShip. Revisão, correção e nova função abrem a preparação sem pôr o executor pra rodar. Quando tu inicia uma correção ou função, o pedido pode seguir para o relato editável, sem precisar copiar de novo. O Reversa continua conduzindo os agentes internos. A conexão vem desligada e não expõe arquivos, comandos de terminal nem publicação.

## Rodar pelo código

Com Git e Node.js 24 instalados:

```bash
git clone https://github.com/2ndplayer01-creator/ReversaShip.git
cd ReversaShip
npm ci
npm start
```

A mesma base de código usa `npm run dist` nos dois sistemas. Na 0.2.2, a release inclui o instalador NSIS x64 (`.exe`) e o AppImage Linux x64 (`.AppImage`). Consulte o [guia de empacotamento](manutencao.md) para requisitos. Para rodar a suíte completa no Windows, use `npm test`.

O [guia Medallion](test/MEDALLION.md) descreve o que cada teste protege, quais serviços são simulados e quais casos requerem autorização. As camadas são internas. O comando inclui o replay do tutorial em um processo separado.

Ao abrir deliberadamente um projeto sem política de edição, o app pode criar `.reversa/reversa-config.json`. Em uma [raiz Git isolada](_reversa_sdd/adendo-0.2.3.md#abertura-de-projetos-com-git), o app pode excluir esse único caminho da lista de arquivos não rastreados antes de criar a política. Uma política anterior é preservada. Se o Git indicar uma mudança, a atualização do servidor ficará bloqueada. Confira `git status --untracked-files=all` e a política do repositório antes de preparar a revisão. Uma permissão local não deve ser compartilhada automaticamente.

## Créditos e comunidade

O ReversaShip é a interface desktop construída sobre o [Reversa, de Sandeco Macedo](https://github.com/sandeco/reversa). O Reversa conduz os fluxos e o trabalho dos agentes; o ReversaShip organiza essa operação na interface.

Testou? [Conta onde travou ou o que funcionou](https://github.com/2ndplayer01-creator/ReversaShip/discussions). Se o projeto te ajudou, uma ⭐ ajuda mais gente a descobrir.

[Licença MIT](LICENSE) · [Créditos e licenças de terceiros](CREDITOS.md) · [Guia de testes](test/MEDALLION.md) · [Documentação técnica](_reversa_sdd/README.md)
