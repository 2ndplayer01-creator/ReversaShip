# ReversaShip 0.1.42 para Windows

Interface Windows para trabalhar com o [Reversa de Sandeco Macedo](https://github.com/sandeco/reversa). O Reversa é o motor separado que define os fluxos e os especialistas; o ReversaShip integra o motor, organiza os trabalhos e intermedeia as operações locais. Veja [créditos e licenças declaradas](CREDITOS.md).

## Primeiros passos

- Use **Iniciar projeto** para abrir a pasta de um projeto existente ou começar um novo. **Contas conectadas** vincula a conta de IA; em **Casa de máquinas**, selecione o modelo do projeto.
- O tutorial pode abrir no primeiro uso. Para rever, use **Ajuda → Tutorial**. Ele usa a calculadora de exemplo e dados fictícios na mesma janela, sem abrir conexões ou iniciar uma tarefa no seu projeto. Pode sair por **Pular tutorial** ou **Esc**. A conta de IA, o SSH, o GitHub e o deploy mostrados são fictícios. O panorama reúne os fluxos principais e **Mais fluxos**, antes dos exemplos na calculadora.
- Em **Trabalho → Como funcionam os fluxos**, consulte os percursos e o que esperar de cada um. Essa ajuda não executa os fluxos.
- Acompanhe pedidos e resultados em **Tarefas** e leia os documentos na aba **Documentação**.

## Testes, entrega e limites

- **Preparar deploy** cria a receita do projeto ou revisa uma já existente. Não instala executor, não abre túnel e não publica.
- Em **Ambiente e produção**, **Revisar envio** transfere por SSH sem ativar. **Atualizar servidor** depende de receita e executor compatíveis e só conta como concluído quando o aplicativo verifica a versão ativa e o serviço.
- **Deploy local** prepara a produção estática no próprio PC, separada do desenvolvimento. Esta versão não inclui conector de túnel público. A pergunta sobre o túnel não ativa o acesso; sugestões aparecem só em **Me ajude a responder**.
- Na 0.1.40, foram verificados a atualização local no Windows, o tutorial offline em dois perfis isolados e o ciclo A → B → A por SSH numa pasta de teste da calculadora. A primeira instalação com GitHub/SSH reais num Windows limpo, a suíte Desktop inteira e o túnel público continuam sem homologação.

O [adendo da 0.1.40](_reversa_sdd/adendo-0.1.40.md) detalha os passos, a verificação e os limites. O [índice do SDD](_reversa_sdd/README.md) conserva a extração histórica dos 51 documentos da 0.1.36, com o [relatório de confiança](_reversa_sdd/confidence-report.md) correspondente.

## Como testar no Windows

Com Node.js e npm compatíveis com o lockfile, rode `npm ci`. Use `npm test` para Bronze + Prata; para incluir o aplicativo desktop, use `npm run test:todos` num Windows de laboratório. Veja o [guia Medallion](test/MEDALLION.md) para a cobertura, os limites e os modos opcionais. Não use seu perfil ou servidor de produção nos testes.

Para empacotar no Windows, consulte as instruções de espaço em disco abaixo. Antes de executar qualquer instalador, confira a procedência e o SHA-256. O build local não publica no GitHub.

Veja as [notas da entrega 0.1.42](_reversa_sdd/adendo-0.1.42.md) e o [histórico da 0.1.41](_reversa_sdd/adendo-0.1.41.md).
Perfis, contas, sessões, registros internos, credenciais, instaladores e receitas de clientes não pertencem ao repositório. Instalação local não equivale a publicar código, artefato ou projetos no GitHub.

## Rodada original

Na 0.1.36, a rodada inicial teve 40 testes sem janela. Após recuperar arquivos de teste, a suíte passou a 196. Esses números pertencem àquele corte e não substituem as verificações da 0.1.41.

### Espaço em disco e ponto de volta

O empacotamento com npm run dist exige 3,5 GB livres e usa uma pasta de preparo própria. Após conferir o instalador, ficam só o Setup, o SHA-256 e o blockmap quando gerado. Se falhar, recolhe os temporários desse build. Preparos interrompidos só são limpos quando têm a marca do empacotador, o processo não existe mais e passaram 24 horas. Saídas antigas sem marca ficam para revisão.

Para atualizar o ReversaShip, mantenha um ponto de volta verificado. Preserve o instalador anterior e copie apenas o estado que a atualização pode alterar; um backup completo do perfil é necessário se houver mudança de formato ou risco real de perda. Não troque o ponto de volta até abrir a versão nova e conferir os dados. Perfis, fontes, anexos, bancos e backups dos projetos não são cache e não entram na limpeza automática.
