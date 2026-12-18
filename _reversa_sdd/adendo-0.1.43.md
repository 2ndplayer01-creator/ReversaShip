# ReversaShip 0.1.43: documentação e produção local

## Encontre o documento pela tarefa

Em **Documentação**, use a busca ou os atalhos de **Comece aqui** quando o projeto tem um índice. Um atalho pode abrir direto numa seção. Use **Voltar ao mapa** para retomar as categorias. A árvore técnica e a cobertura continuam disponíveis; navegar não altera documentos nem permissões.

O Cortando Giro serviu de caso para validar as perguntas de operação. O app usa o índice Markdown de cada projeto, sem embutir conteúdo do Cortando Giro. Projetos sem índice conservam a busca e o mapa padrão.

## Túnel local experimental

O [conector Cloudflare Tunnel](../producao-local-publica.md) fica desligado por padrão. Digite a escolha em **Preparar deploy → Deploy local** se quiser usá-lo. O app pede autorização para o endereço HTTPS, a versão e a porta local. Serve somente a pasta estática preparada; não cria DNS, túnel na conta ou credenciais. A interface foi testada com respostas simuladas. A conexão pública real ficou fora do escopo desta entrega.

## Release, atualizações e limpeza

O build gera o instalador Windows e o checksum localmente e recolhe sua própria bancada. A publicação em GitHub Releases é uma etapa explícita no repositório privado autorizado. Não é atualização automática: no app, **GitHub do projeto → Abrir GitHub Releases** abre a página; confira a origem e o SHA-256 antes de instalar.

Os backups, perfis, arquivos do projeto, sessões e históricos não são descartáveis. **Ambiente e produção → Espaço no PC** oferece revisão das sobras reconhecidas e dos backups, sem uma exclusão geral de pastas.

A limpeza das consultas isoladas do ReversaShip (ajuda de respostas e observação da execução) só recolhe suas pastas marcadas após o processo encerrar. Em nova execução, verifica sobras reconhecidas com mais de 24 horas e processos comprovadamente encerrados. Deixa itens desconhecidos ou em uso. Não altera o Reversa e não é uma faxina automática nos projetos.
