# ReversaShip 0.1.40 para Windows — adendo de funcionamento e validação

Este adendo atualiza o [índice do SDD](README.md). A extração original da 0.1.36 e seu [relatório de confiança](confidence-report.md) registram aquela versão e continuam preservados. Onde houver diferença de interface, este adendo descreve a 0.1.40.

## Começar e consultar

- **Primeira utilização:** o tutorial pode aparecer ao abrir um perfil novo. Para rever, abra **Ajuda → Tutorial**. Avance pelo destaque ou por **Próximo**; use **Pular tutorial** ou **Esc** para voltar ao aplicativo. A demonstração usa uma calculadora e dados fictícios. Não é preciso conectar conta, acessar GitHub nem executar um deploy.
- **Trabalho → Como funcionam os fluxos:** ajuda em texto na mesma tela, abaixo da lista de fluxos. Resume quando usar, o que informar e o resultado esperado. Abrir a ajuda não inicia uma sessão nem altera o projeto.
- **Documentação:** consulte o panorama e as áreas do projeto. Quando disponíveis, os itens por área seguem Requisitos → Desenho → Tarefas → Contratos. A identificação de nível depende dos metadados do Reversa, e o indicador de cobertura descreve o material encontrado, não é garantia de completude. Sem índice visual, a leitura de Markdown continua disponível.
- **Contas conectadas:** após abrir a autorização no navegador, **Cancelar** encerra apenas a tentativa de conexão. Não desconecta uma conta já vinculada. Depois que a tentativa for encerrada, você pode iniciar outra. Se a autorização terminou nesse intervalo, confira o estado real em Contas conectadas.

## Preparar e conferir uma entrega

1. Em **Trabalho → Preparar deploy**, escolha **Preparar do zero** (sem receita) ou **Revisar deploy** (receita existente). Cadastre o destino por **Ambiente e produção** quando necessário.
2. **Preparar do zero** salva a receita `.reversaship/delivery.json` no PC. Inclua a receita e os testes em um commit. A preparação não instala executor, não envia a versão e não publica. No modo **Com executor na pasta do projeto**, o aplicativo pede o SHA-256 do arquivo revisado, que deve estar disponível no servidor, e exige Python 3 no destino.
3. **Revisar deploy** confere a receita do commit e o destino sem substituir o arquivo. **Conferir servidor por SSH** é uma consulta opcional ao servidor cadastrado, não uma ativação.
4. **Ambiente e produção → Revisar envio → Enviar revisão por SSH**, no caminho simples, transfere a revisão. Isso **não ativa** a versão. Com uma receita de atualização configurada, use **Atualizar servidor**, confira as etapas e só considere concluído quando a versão ativa e o serviço forem verificados. Retornar à anterior também exige conferência.

### Produção neste computador

Em **Trabalho → Preparar deploy → Deploy local**, a versão de produção fica separada da prévia de desenvolvimento. A 0.1.40 serve apenas arquivos de um site estático já preparados, com `index.html`, em porta própria e acessível por `127.0.0.1`. A preparação não substitui a versão em uso. É possível iniciar, trocar, voltar e desligar quando o ambiente local está pronto. A sessão local é encerrada junto com o ReversaShip; e o fluxo não inicia um backend.

A pergunta de túnel aceita sua escolha sem sugerir automaticamente; **Me ajude a responder** é opcional. A 0.1.40 entregue **não vem com conector de túnel**. Informar preferência, porta ou domínio não abre acesso pela internet. Acesso externo exige integração compatível, verificação e autorização separada.

## Evidência e limites

| Cenário | O que foi verificado | O que não demonstra |
|---|---|---|
| Replay do tutorial | 112 paradas em perfis de teste no Windows, sem rede e com retorno na mesma janela. A calculadora demonstra documentação, correção da soma e porcentagem. | Conexão real, nova instalação de Windows, ou publicação durante o tutorial. O encerramento é fictício. |
| SSH da calculadora | Atualizar e restaurar a versão em pasta isolada do servidor, com confirmação da sequência A → B → A. | Homologação de primeiro login, repositório, backend com banco ou deploy geral de clientes. |
| Produção local estática | Ativação, retorno e desligamento no próprio PC. | Acesso externo ou túnel público. |
| Cancelar autorização | Cenário isolado de cancelamento seguido de nova tentativa e confirmação de cancelamentos no serviço real do Codex. | Homologação de novo login via navegador em máquina limpa. |
| Instalação 0.1.40 | Pacote x64 verificável, aplicativo iniciado após atualização do Windows existente, estado preservado. | Instalação e integrações de ponta a ponta em outro Windows limpo. |

A primeira utilização real de GitHub e SSH em Windows limpo, bem como o túnel público, seguem pendentes. O teste padrão com 232 casos não inclui a suíte Desktop completa. As quatro revisões e respectivos testes de fluxo são registradas separadamente; seus resultados não alteram retroativamente as contagens da extração histórica.

## Rastreabilidade desta versão

- Tutorial: `app/index.html`, `app/tour.js`, `app/tour-film.js`.
- Guia em Trabalho e navegação: `app/workspace.js`, `app/styles.css`; ver [Trabalho](trabalho/requirements.md).
- Mapa da Documentação: `app/sdd-map.js`, `desktop/document-metadata.cjs`; ver [Documentação](documentacao/design.md).
- Login e deploy: `desktop/account-login.cjs`, `app/deploy.js`, `desktop/deploy.cjs`, `desktop/project-executor.cjs`, `desktop/updates.cjs`, `desktop/delivery.cjs`, `desktop/local-production.cjs`, `desktop/local-web.cjs`, `desktop/local-access.cjs`; ver [Integrações](integracoes/contracts.md).
- Autoria e licenças: [créditos](../CREDITOS.md). A licença MIT da calculadora de Aaron Kuyucu acompanha o recurso. O motor Reversa, de Sandeco Macedo, é uma distribuição separada.

## Revisões antes de publicar

As quatro revisões da 0.1.40 ficaram separadas. Os resultados e riscos são apresentados nos relatórios de Código, UI, Testes e Documentação. Correr um fluxo de revisão não corrige automaticamente os achados. Nenhuma configuração de cliente nem perfil fez parte do pacote de revisão.
