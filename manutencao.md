# Manutenção do ReversaShip

## Empacotar e distribuir

No Windows, `npm run dist` gera o instalador x64 e o checksum, mas não publica. Use `npm run release:privada -- DONO/ReversaShip` para conferir os arquivos antes de publicar; `--confirmar` inicia o envio. Publique somente o instalador validado e confirme o repositório de destino. O instalador não tem assinatura digital.

## Rodada original

Na 0.1.36, a rodada inicial teve 40 testes sem janela. Após recuperar arquivos de teste, a suíte passou a 196. Esses números pertencem àquele corte e não substituem as verificações da 0.1.41.

### Espaço em disco e ponto de volta

O empacotamento com npm run dist exige 3,5 GB livres e usa uma pasta de preparo própria. Ao validar o instalador, mantém Setup, SHA-256, blockmap quando gerado e, para uma árvore Git limpa e inalterada, o comprovante local de proveniência. Se falhar, tenta recolher os arquivos que o próprio empacotamento criou; itens que não consegue validar ou remover são preservados. No próximo build, examina até 20 preparos antigos marcados, e só remove os que têm mais de 24 horas e processo inexistente. Saídas sem marca ficam para revisão.

Para atualizar o ReversaShip, mantenha um ponto de volta verificado. Preserve o instalador anterior e copie apenas o estado que a atualização pode alterar; um backup completo do perfil é necessário se houver mudança de formato ou risco real de perda. Não troque o ponto de volta até abrir a versão nova e conferir os dados. Perfis, fontes, anexos, bancos e backups dos projetos não são cache e não entram na limpeza automática.

A limpeza das consultas isoladas do ReversaShip (ajuda de respostas e observação da execução) só recolhe suas pastas marcadas após o processo encerrar. Em nova execução, verifica sobras reconhecidas com mais de 24 horas e processos comprovadamente encerrados. Deixa itens desconhecidos ou em uso. Não altera o Reversa e não é uma faxina automática nos projetos.
