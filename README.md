# ReversaShip

**Crie um projeto do zero ou entenda um que já existe, faça a próxima mudança e acompanhe a entrega, tudo no mesmo app.**

O ReversaShip é um aplicativo para Windows construído sobre o [Reversa, de Sandeco Macedo](https://github.com/sandeco/reversa). O Reversa conduz os fluxos e o trabalho dos agentes. O ReversaShip reúne projetos, documentação, tarefas e publicação numa interface visual, sem precisar coordenar cada etapa pelo terminal.

## Por que usar

- **Entre num projeto sem começar no escuro.** Documente a base que já existe, navegue por assunto ou por pasta e consulte diagramas e referências ao código sem perder o contexto.
- **Veja o que a IA tá fazendo.** Escolha um fluxo, como corrigir um bug ou criar uma função, e acompanhe os agentes na Casa de Máquinas. As tarefas guardam decisões e resultados pra tu não perder o fio.
- **Prepare a publicação antes de mexer no servidor.** Revise o que será enviado por SSH sem ativar a versão. Quando o projeto tiver uma receita e um executor compatíveis, aplique a atualização e confira a versão que ficou rodando. A [produção local com túnel](producao-local-publica.md) é experimental e vem desligada.

## Instalar ou atualizar no Windows

Em [Releases](https://github.com/2ndplayer01-creator/ReversaShip/releases/latest), baixe e abra o instalador **ReversaShip Setup** para Windows x64. É o mesmo arquivo pra instalar do zero ou atualizar uma versão anterior do mesmo usuário, sem desinstalar e sem perder projetos, contas ou sessões. Se o ReversaShip estiver aberto, encerre pelo ícone perto do relógio quando não houver tarefa em andamento e clique em **Tentar novamente**.

O instalador não tem assinatura digital. Confira a origem e o SHA-256 na [página da versão](https://github.com/2ndplayer01-creator/ReversaShip/releases/latest). Quando disponível, o relatório do VirusTotal fica junto do arquivo que foi analisado.

## Comece pela calculadora

Abra **Ajuda → Tutorial** pra ver um projeto passar pela documentação, pela correção de um bug e pela criação de uma função. A demonstração usa dados fictícios e não conecta contas nem publica nada. Quando quiser usar teus próprios arquivos, vá em **Iniciar projeto**. Pra rodar um fluxo com IA, vincule tua conta em **Contas conectadas**.

**Se tu já abriu um projeto e pensou “por onde eu começo?”, deixa uma ⭐ no GitHub.** É o jeito mais simples de apoiar o ReversaShip e ajudar mais gente a descobrir o projeto.

## Como testar no Windows

Pra trabalhar no código, rode `npm ci` e depois `npm test`. Esse comando roda a suíte completa, incluindo o app no Electron e o tutorial.

[Licença MIT](LICENSE) · [Créditos e licenças de terceiros](CREDITOS.md) · [Guia de testes](test/MEDALLION.md) · [Empacotamento](manutencao.md) · [Documentação técnica](_reversa_sdd/README.md)
