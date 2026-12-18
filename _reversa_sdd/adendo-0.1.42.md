# ReversaShip 0.1.42: revisão do tutorial

Abra **Ajuda → Tutorial** para rever a demonstração. Ela acontece na mesma janela, sobre uma interface fictícia. Avance pelas cenas ou use **Pular tutorial** (ou **Esc**) para voltar ao app real. Seus projetos não aparecem na demonstração.

## Roteiro

1. Comece por **Contas conectadas**, com uma conta de IA fictícia. No projeto de exemplo, a calculadora já está disponível. Veja **Ambiente e produção** com SSH fictício, **GitHub do projeto** com repositório fictício e o seletor em **Perguntas do projeto**.
2. Em **Trabalho**, veja todos os fluxos principais destacados juntos. Depois abra **Mais fluxos** no tutorial e veja os fluxos adicionais destacados em grupo. O cursor indica onde avançar, sem repetir a descrição de cada cartão.
3. Em **Documentar projeto**, acompanhe a **Casa de Máquinas** na ordem registrada dos sete especialistas da execução da calculadora. A cena destaca quem está em ação em cada trecho: Arqueólogo, Arquiteto e Revisor. O replay mostra a ordem registrada, não afirma que os especialistas trabalharam simultaneamente. Veja **Tarefas** e, depois da conclusão, o resultado em **Documentação**.
4. Acompanhe **Consertar algo** no bug de exemplo e depois **Criar uma função**, ainda na calculadora fictícia.
5. Volte a **Ambiente e produção**. A cena de deploy mostra o envio fictício até o resultado; só então o tutorial termina e a janela volta ao app real.

## Verificação do tutorial

A camada Ouro abriu o tutorial por **Ajuda → Tutorial** no Electron e percorreu 72 cenas a 200% de zoom. Foram conferidos os dois destaques de grupo, os papéis na Casa de Máquinas, a volta pelo teclado, pular, rever e encerrar na mesma janela. O ensaio registrou zero requisições externas.

## O que o replay não comprova

A ordem da Casa de Máquinas vem de uma gravação da calculadora. Ao rever o tutorial, o aplicativo não executa novamente os especialistas, não conecta contas, não abre SSH, não altera nenhum repositório e não publica. Esta nota não é prova de novo instalador, instalação em Windows limpo ou túnel público funcional. Consulte o [guia Medallion](../test/MEDALLION.md) para distinguir o replay dos testes de integração.
