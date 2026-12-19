# P2 item 5 · Atualização do ReversaShip no desktop

2026-12-18 · Pedido personalizado · Implementação local com testes simulados

## Vigência

Complementa [Integrações](../integracoes/requirements.md) e [Arquitetura](../architecture.md) para as próximas distribuições x64. O trabalho preserva o estado e o motor Reversa, a tarefa 002 e a atualização de servidores em `desktop/updates.cjs` e `app/updates.js`.

## Fluxo e arquivos

- `desktop/app-update.cjs` consulta a release estável mais recente de `2ndplayer01-creator/ReversaShip` na abertura do aplicativo empacotado. A tag precisa ter três componentes numéricos, com prefixo v opcional, e superar a versão local. Usa o NSIS x64 do empacotador ou o AppImage linux-x64. Exige o arquivo .sha256 do pacote ou uma entrada inequívoca em SHA256SUMS ou SHA256SUMS.txt. Confere tamanho, SHA-256 e digest do GitHub quando disponível.
- `app/index.html`, `app/styles.css` e `app/app-update.js` mostram o aviso. Ver novidades abre a página oficial da tag. Depois dispensa o aviso até outra abertura. Só Atualizar autoriza baixar e instalar a versão exibida.
- `desktop/preload.cjs` exige clique confiável. `desktop/main.cjs` verifica a origem IPC, acompanha operações em andamento e fecha a bandeja. O atualizador espera tarefas e gravações, repete a conferência antes de liberar a troca e encerra o aplicativo.
- `desktop/update-worker.cjs` aguarda a saída, confere o pacote novamente e mantém a versão anterior até a confirmação da janela. No Windows usa um auxiliar independente, copia a instalação e chama o NSIS por usuário. No Linux exige AppImage x64 gravável do usuário e troca o arquivo por renomeação no mesmo volume, preservando o modo. Em falha de instalação ou encerramento precoce tenta restaurar e reabrir a versão anterior. Se o processo continuar vivo sem confirmação por 90 segundos, guarda a cópia e tenta avisar sem interrompê-lo.

## Verificação e retomada

A suíte `test/app-update.test.cjs` foi incluída em Prata em `test/medallion-suites.json`. Os 14 casos passaram no Windows com rede, processos de instalação, reabertura e Electron simulados. Os testes usam arquivos temporários, incluindo sentinelas de perfil, e verificam versões, seleção de pacote, origem, hash, truncamento, permissões, espaço, recuperação, aviso, preload, IPC, espera, bandeja e confirmação da janela.

Rodada local com Node 24.18.0 e NODE_PATH das dependências instaladas, sem instalação nem publicação. Comando para repetir com as dependências disponíveis no ambiente de teste

```text
node --test test/app-update.test.cjs test/feature-reviews.test.cjs test/build-desktop.test.cjs test/release-private.test.cjs test/updates.test.cjs test/storage.test.cjs
```

69 aprovações, zero falhas e um teste de limpeza de AppImage específico de Linux ignorado no Windows.

A retomada é a homologação em ambientes descartáveis com os pacotes finais. Conferir nomes, redirecionamentos e hashes reais da release. Exercitar o auxiliar Electron e o fechamento pela bandeja, NSIS por usuário, atalhos e registro após falha, AppImage com FUSE e extração, modo de execução, volume sem espaço e diretório sem escrita. Validar tarefa iniciada durante o download, janela na versão esperada, recuperação após falha e persistência de projetos, contas e sessões com dados de teste. Conferir também a notificação de falha se a reabertura da versão anterior falhar. No Linux esse último aviso externo depende de zenity, xmessage ou notify-send.
