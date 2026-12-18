# ReversaShip 0.1.46 para Windows

Interface Windows para trabalhar com o [Reversa de Sandeco Macedo](https://github.com/sandeco/reversa). O Reversa é o motor separado que define os fluxos e os especialistas; o ReversaShip integra o motor, organiza os trabalhos e intermedeia as operações locais. Veja [créditos e licenças declaradas](CREDITOS.md).

## Instalar ou atualizar no Windows

Baixe o **ReversaShip Setup.exe** de [Releases](https://github.com/2ndplayer01-creator/ReversaShip/releases/latest) (o arquivo tem o número da versão) e abra. O mesmo instalador faz a primeira instalação ou substitui uma versão anterior instalada para o mesmo usuário, no mesmo local. Não precisa desinstalar nem instalar Node.js à parte. Seus projetos, contas, sessões e preferências ficam no perfil e não são apagados.

Se o ReversaShip estiver aberto, encerre pelo ícone perto do relógio e clique em **Tentar novamente**. O instalador não força o fechamento. O instalador não tem assinatura digital; confirme a origem e o SHA-256 publicado.

## Primeiros passos

- Use **Iniciar projeto** para abrir a pasta de um projeto existente ou começar um novo. **Contas conectadas** vincula a conta de IA; em **Casa de máquinas**, selecione o modelo do projeto.
- O tutorial pode abrir no primeiro uso. Para rever, use **Ajuda → Tutorial**. Ele usa a calculadora de exemplo e dados fictícios na mesma janela, sem abrir conexões ou iniciar uma tarefa no seu projeto. Pode sair por **Pular tutorial** ou **Esc**. A conta de IA, o SSH, o GitHub e o deploy mostrados são fictícios. O panorama reúne os fluxos principais e **Mais fluxos**, antes dos exemplos na calculadora.
- Em **Trabalho → Como funcionam os fluxos**, consulte os percursos e o que esperar de cada um. Essa ajuda não executa os fluxos.
- Em **Documentação**, use a busca e o mapa por assuntos. Se o projeto tem um índice, a página **Comece aqui** pode oferecer atalhos para tarefas e seções. Em **Todos os arquivos**, alterne entre categorias por assunto e a estrutura original por pastas. O leitor tem acesso de volta ao mapa. A aba lê os arquivos originais: não há botão para criar uma cópia da documentação na pasta do projeto. A saída do site de documentação continua separada. Acompanhe pedidos e resultados em **Tarefas**.

## Testes, entrega e limites

- **Preparar deploy** cria a receita do projeto ou revisa uma já existente. Não instala executor, não abre túnel e não publica.
- Em **Ambiente e produção**, **Revisar envio** transfere por SSH sem ativar. **Atualizar servidor** depende de receita e executor compatíveis e só conta como concluído quando o aplicativo verifica a versão ativa e o serviço.
- **Deploy local** prepara a produção estática no próprio PC, separada do desenvolvimento. O conector Cloudflare Tunnel é **experimental**: não é ligado por padrão, exige configuração própria e só inicia com autorização explícita. O app não cria DNS ou credenciais. Veja [Produção local pública](producao-local-publica.md).
- O ciclo A → B → A por SSH foi verificado na 0.1.40 em uma pasta isolada da calculadora. Isso não valida o conector experimental. Não tratamos Windows limpo nem um túnel público real como testes desta entrega.

O [adendo da 0.1.40](_reversa_sdd/adendo-0.1.40.md) detalha os passos, a verificação e os limites. O [índice do SDD](_reversa_sdd/README.md) conserva a extração histórica dos 51 documentos da 0.1.36, com o [relatório de confiança](_reversa_sdd/confidence-report.md) correspondente.

## Como testar no Windows

Com Node.js e npm compatíveis com o lockfile, rode `npm ci` e depois `npm test`. Esse comando roda a suíte completa, inclusive a janela do Electron e o tutorial. Ele usa perfis de laboratório; não habilite testes reais com contas ou servidores de produção. A organização interna e os limites estão no [guia de testes](test/MEDALLION.md).

Para empacotar no Windows, consulte as instruções de espaço em disco abaixo. Antes de executar qualquer instalador, confira a procedência e o SHA-256. O build local não publica no GitHub.

Veja as [notas da 0.1.46](_reversa_sdd/adendo-0.1.46.md), as [notas da 0.1.45](_reversa_sdd/adendo-0.1.45.md), as [notas da 0.1.44](_reversa_sdd/adendo-0.1.44.md), as [mudanças da 0.1.43](_reversa_sdd/adendo-0.1.43.md) e o [histórico da 0.1.42](_reversa_sdd/adendo-0.1.42.md).
Perfis, contas, sessões, registros internos, credenciais, instaladores e receitas de clientes não pertencem ao repositório. Instalação local não equivale a publicar código, artefato ou projetos no GitHub.

## Rodada original

Na 0.1.36, a rodada inicial teve 40 testes sem janela. Após recuperar arquivos de teste, a suíte passou a 196. Esses números pertencem àquele corte e não substituem as verificações da 0.1.41.

### Espaço em disco e ponto de volta

O empacotamento com npm run dist exige 3,5 GB livres e usa uma pasta de preparo própria. Ao validar o instalador, mantém Setup, SHA-256, blockmap quando gerado e, para uma árvore Git limpa e inalterada, o comprovante local de proveniência. Se falhar, tenta recolher os arquivos que o próprio empacotamento criou; itens que não consegue validar ou remover são preservados. No próximo build, examina até 20 preparos antigos marcados, e só remove os que têm mais de 24 horas e processo inexistente. Saídas sem marca ficam para revisão.

Para atualizar o ReversaShip, mantenha um ponto de volta verificado. Preserve o instalador anterior e copie apenas o estado que a atualização pode alterar; um backup completo do perfil é necessário se houver mudança de formato ou risco real de perda. Não troque o ponto de volta até abrir a versão nova e conferir os dados. Perfis, fontes, anexos, bancos e backups dos projetos não são cache e não entram na limpeza automática.

A limpeza das consultas isoladas do ReversaShip (ajuda de respostas e observação da execução) só recolhe suas pastas marcadas após o processo encerrar. Em nova execução, verifica sobras reconhecidas com mais de 24 horas e processos comprovadamente encerrados. Deixa itens desconhecidos ou em uso. Não altera o Reversa e não é uma faxina automática nos projetos.
