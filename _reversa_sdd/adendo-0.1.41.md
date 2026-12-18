# ReversaShip 0.1.41: notas de revisão

A metodologia, os fluxos e os especialistas são do **Reversa de Sandeco Macedo**. O ReversaShip fornece a interface e integração para Windows. Veja os [créditos](../CREDITOS.md).

- As verificações são separadas por [camada Medallion](../test/MEDALLION.md). O tutorial continua um replay interativo fictício na mesma janela. Pular ou terminar volta ao app real, sem abrir conta, repositório ou SSH.
- Em **Ambiente e produção**, enviar uma revisão por SSH e confirmar sua ativação são coisas diferentes. A transferência simples não troca a versão ativa. A atualização gerenciada depende de receita e de executor compatíveis; deve mostrar o resultado da verificação. Em **Trabalho**, **Preparar deploy** também dá acesso a **Revisar deploy** (não confundir com **Revisar envio**).
- O deploy local padrão usa loopback; não oferece publicação automática na internet. A pergunta de túnel reaproveita o mecanismo do app: achados e sugestões só aparecem se a pessoa pedir **Me ajude a responder**. Não é provisionamento de acesso público.

## Evidências e limites

O [adendo da 0.1.40](adendo-0.1.40.md) registra evidências históricas: a transferência, ativação e reversão A → B → A usaram SSH real numa pasta de teste da calculadora; o ensaio não valida a primeira configuração com contas GitHub/SSH em Windows limpo nem a publicação de um sistema com banco. O envio mostrado no tutorial é fictício. Não confunda essas provas com uma homologação do instalador 0.1.41 nem com uma publicação no GitHub.

Antes de redistribuir o instalador, confira que os avisos de terceiros acompanham os binários. A licença MIT do Reversa não é uma licença do ReversaShip.

## Mudanças desde a 0.1.40

- Testes divididos em Bronze, Prata e Ouro; a prova do replay renderizado passa à execução separada junto do Ouro, sem conta ou servidor real.
- O instalador de Windows é NSIS x64, sem assinatura digital nesta entrega. O manifesto inclui o arquivo de créditos e os avisos empacotados da calculadora e do GitHub CLI.
- O mapa e os contratos históricos do SDD continuam separados das correções e provas recentes. As orientações de uso de **Contas conectadas**, **Documentação**, **Trabalho** e **Preparar deploy** estão no [adendo anterior](adendo-0.1.40.md), que complementa a extração 0.1.36. Nenhuma dessas notas equivale a nova extração integral.

## Fechamento das quatro revisões

- **Código:** reconexão usa o novo perfil verificado; vínculos de produção, conta GitHub e desconexões só mudam após gravação. Envio com confirmação remota e falha no histórico não vira falso fracasso; resultado incerto consulta a referência exata antes de liberar outro envio. Consulta de deploy gerenciado só libera nova confirmação quando o adaptador comprova que não iniciou. A limpeza de preparo local não toca pastas desconhecidas, de outro projeto ou em uso.
- **Interface:** voltar da conclusão restaura a última cena. O balão e seus controles ficam utilizáveis por teclado e com zoom; o cabeçalho indica a posição no capítulo. O guia não depende de controles fora da vista. Deploy local informa que o acesso externo não está configurado nesta versão.
- **Testes:** o mapa Medallion roda Bronze e Prata separadamente e declara Ouro de forma explícita. Na revisão, desabilitar a navegação enganava os cinco testes estáticos do tutorial; o teste Electron detecta a quebra e não falha por mudar só um rótulo.
- **Documentação e empacotamento:** README e SDD acompanham os fluxos; os créditos preservam a autoria do Reversa de Sandeco e as licenças de terceiros. O build confere o binário e a licença da versão fixada do GitHub CLI.

**Limites:** um perfil vazio no Electron não substitui um Windows recém-instalado com sua primeira autorização GitHub e configuração SSH. Produção estática local em loopback não equivale a túnel público. Estão separados dos ensaios offline e das correções comprovadas. Não é um atestado de segurança nem uma licença pública da interface.

Para a etapa posterior à validação, veja [publicação privada de versões](release-privada.md).

- **Leitor de documentação:** atualizar apenas os metadados renova o mapa, sem recarregar o diagrama que já está aberto. Mudanças no conteúdo continuam atualizando o leitor.

- **Casa de Máquinas:** revisões com perguntas ainda pendentes ficam num cartão próprio, com contagem e retorno à revisão, mesmo quando a tarefa encerrada já saiu do painel. O rascunho e o vínculo entre abas são preservados.
