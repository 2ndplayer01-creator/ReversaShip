# Publicar uma versão privada

Faça esta etapa somente após a aprovação do código e do instalador exato. Não use a pasta de laboratório como repositório de publicação.

1. No GitHub, abra o repositório de destino pela conta autorizada. Confira proprietário/repositório, conta ativa e selo **Private** antes de criar a versão. Não altere a visibilidade.
2. Confira o SHA completo do commit enviado e das fontes usadas para gerar o instalador. Se a cópia de build não tiver Git, compare o manifesto de arquivos com o snapshot do commit, incluindo o lockfile; a versão em `package.json` e o hash do EXE, sozinhos, não vinculam o instalador ao código.
3. Para publicação manual, pare se já existir tag ou Release; não mova tag nem sobrescreva anexos. A rotina de linha de comando abaixo consegue reconhecer a tag já existente no SHA exato e conferir uma Release com os anexos esperados, sem alterá-la.
4. Em **Releases → Draft a new release**, aponte a nova tag da versão para o commit completo verificado, não para a ponta atual de uma branch por conveniência. Se a tela não permitir confirmar o commit exato, não publique por ela.
5. Anexe apenas o instalador `.exe` daquela versão e seu arquivo de SHA-256. Compare o hash calculado no arquivo com o registrado na validação (PowerShell: `Get-FileHash -Algorithm SHA256 -LiteralPath <arquivo>`). Não anexe logs de laboratório, fonte avulsa, perfil, credenciais ou configuração de clientes.
6. Depois de publicar, confira que o repositório continua privado, a tag resolve para o commit aprovado e aparecem apenas os dois anexos enviados. O GitHub lista automaticamente os arquivos de código-fonte associados à tag; não são anexos manuais. Registre o link da versão privada, o commit e o SHA-256.

## Instaladores antigos

Não publique um instalador histórico como se fosse produto de um commit apenas porque ambos informam a mesma versão. Sem prova de vínculo ao código, mantenha o arquivo local como histórico ou armazene-o à parte explicitamente sem tag. Um novo build a partir de um commit conhecido, conferido e validado é um novo artefato, não substitui o instalador arquivado.

## Caminho reproduzível

Use npm ci em uma cópia Git limpa e npm run dist. O build volta a conferir o runtime e o instalador antes de recolher o preparo. Se a árvore estiver limpa do início ao fim, o instalador recebe um comprovante local de versão, commit e SHA-256. Sem esse comprovante não há publicação automatizada.

Depois de validar a instalação e enviar o commit ao GitHub privado, npm run release:privada -- DONO/ReversaShip mostra a prévia sem gravar nada. Acrescentar --confirmar cria uma tag para o SHA verificado, sem mover uma tag existente e uma Release normal somente quando o repositório é privado, a conta proprietária está autenticada e a branch remota corresponde ao commit. O fluxo confere no GitHub os hashes do instalador e do checksum; não sobrescreve uma tag nem um anexo existente. Em caso de resposta perdida, consulta o destino em vez de reenviar às cegas.

No GitHub do projeto, Abrir GitHub Releases só aparece depois de confirmar o destino com a conta. O botão abre a página: não envia arquivos, não baixa o instalador e não atualiza o aplicativo. A instalação é manual, após conferir a origem e o SHA-256. Código, testes e SDD via Git; instalador estável via Releases; logs, perfis, backups, banco e laboratórios ficam de fora.
