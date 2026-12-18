# Manutenção do ReversaShip

## Empacotar e distribuir

Use a mesma revisão do código e os mesmos comandos (`npm ci`, depois `npm run dist`) nos dois sistemas. O empacotamento é nativo: no Windows gera o instalador NSIS x64 (`.exe`); no Linux x64/arm64 gera o AppImage da arquitetura executada (`.AppImage`). A release 0.2.2 inclui Windows x64 e Linux x64; Linux ARM64 é uma opção do empacotador, não um arquivo dessa release. Os arquivos saem em `release/`, acompanhados do SHA-256, e o comando não publica. Use `npm run release:privada -- DONO/ReversaShip` para conferir a distribuição Windows antes de publicar; `--confirmar` inicia o envio. Esse publicador legado não envia AppImages. Para uma release com dois sistemas, confira a versão e o commit de origem nos comprovantes de cada build, anexe os dois pacotes e os checksums a um único rascunho, verifique os anexos e só depois publique. Confirme o repositório de destino. O instalador Windows não tem assinatura digital.

No Linux, dê permissão de execução (`chmod +x ReversaShip-<versão>-linux-<arquitetura>.AppImage`) e abra o AppImage. Se a instalação não tiver FUSE, o runtime pode ser executado sem montar com `APPIMAGE_EXTRACT_AND_RUN=1`. Para trabalhar pelo código com ambiente gráfico, use `npm ci` e `npm start`. Instale `gh` no sistema se quiser usar a integração com GitHub; o app não tenta usar `gh.exe` no Linux. O assistente Codex usa o binário oficial da plataforma, sem mudar o motor Reversa.

Na primeira abertura, a pasta sugerida é `C:\Projetos` no Windows e `$HOME/Projetos` no Linux. Se não puder usar a base padrão, o app oferece escolher outra pasta. Uma pasta previamente salva ou criada pelo usuário não é migrada. O perfil continua no diretório de dados do Electron de cada sistema, respeitando os caminhos de teste que já existiam. Preparação do GitHub CLI, inventário de instaladores Windows e fluxos experimentais de produção local que dependem de executáveis Windows não ganham suporte Linux automaticamente.

## Rodada original

Na 0.1.36, a rodada inicial teve 40 testes sem janela. Após recuperar arquivos de teste, a suíte passou a 196. Esses números pertencem àquele corte e não substituem as verificações da 0.1.41.

### Espaço em disco e ponto de volta

O empacotamento com npm run dist exige 3,5 GB livres e usa uma pasta de preparo própria. Ao validar o instalador, mantém Setup, SHA-256, blockmap quando gerado e, para uma árvore Git limpa e inalterada, o comprovante local de proveniência. Se falhar, tenta recolher os arquivos que o próprio empacotamento criou; itens que não consegue validar ou remover são preservados. No próximo build, examina até 20 preparos antigos marcados, e só remove os que têm mais de 24 horas e processo inexistente. Saídas sem marca ficam para revisão.

Para atualizar o ReversaShip, mantenha um ponto de volta verificado. Preserve o instalador anterior e copie apenas o estado que a atualização pode alterar; um backup completo do perfil é necessário se houver mudança de formato ou risco real de perda. Não troque o ponto de volta até abrir a versão nova e conferir os dados. Perfis, fontes, anexos, bancos e backups dos projetos não são cache e não entram na limpeza automática.

A limpeza das consultas isoladas do ReversaShip (ajuda de respostas e observação da execução) só recolhe suas pastas marcadas após o processo encerrar. Em nova execução, verifica sobras reconhecidas com mais de 24 horas e processos comprovadamente encerrados. Deixa itens desconhecidos ou em uso. Não altera o Reversa e não é uma faxina automática nos projetos.
