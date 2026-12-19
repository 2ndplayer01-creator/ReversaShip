# Perguntas para validação · ReversaShip

Revisão de 19/12/2026 sobre a fonte local 0.2.3. Q01 segue aberta por orientação do responsável. A interface aceita a sintaxe UNC (app/workspace.js:2138–2147,2247), mas o desktop no Windows exige letra após a resolução. Não há homologação registrada de UNC ou unidades mapeadas. Q02 conserva o relato da 0.1.36. Q03 registra um achado para a revisão geral, com validação gráfica pendente no Linux. Não informe contas ou caminhos reais.

## Q01 · Pastas de rede no Windows

**Contexto** · app/workspace.js, em localProjectForm, menciona endereço de rede. desktop/projects.cjs, em folderAt, exige que o caminho real comece por uma letra de unidade no Windows. Um caminho UNC que continue nesse formato após a resolução é recusado.

**Spec afetada** · [Projetos](projetos/requirements.md), R11.

**Pergunta** · O suporte pretendido se limita a caminhos resolvidos com uma letra de unidade ou também deve incluir caminhos UNC diretos?

**Impacto** · Define se há divergência na mensagem do formulário ou uma capacidade esperada ainda ausente.

**Resposta:** <!-- preencha aqui -->

---

## Q02 · Integrações homologadas

**Contexto** · desktop/providers.cjs, desktop/github.cjs, desktop/delivery.cjs e desktop/updates.cjs incluem adaptadores e verificações. A fonte local não contém resultados de homologação operacional desta versão.

**Spec afetada** · [Integrações](integracoes/requirements.md), R10, R16 e R17.

**Pergunta** · Quais integrações têm homologação registrada para a versão 0.1.36 entre Codex, GitHub, Compose e entrega por SSH? Se não houver registro, basta indicar isso.

**Impacto** · Permite diferenciar suporte implementado e homologação declarada. Nenhuma conexão é necessária para responder.

✅ Respondida e incorporada à revisão documental.

**Resposta:**

> Na verificação da 0.1.36 instalada no Windows em 17/12/2026, a integração com o Codex funcionou para consultar o catálogo de uma conta já conectada, iniciar Documentar o app, responder à entrevista e gerar os documentos desta cópia. Não foi testado um login novo. Não localizei homologação operacional desta versão em GitHub, Compose ou entrega real por SSH. A reconstrução limpa e os 40 testes automatizados passaram em uma cópia separada, incluindo contratos simulados de atualização. São evidências externas a esta extração e não certificam produção. Não há atestado de homologação formal dessas integrações nos registros revisados.

---

## Q03 · Caminhos locais no Linux

**Contexto:** A rotina de primeira abertura aceita a base Linux em desktop/project-base.cjs:7–28. No formulário, a pasta do seletor volta ao campo de texto. Em teste isolado, absoluteFolder recusou /home/exemplo/Projetos/App e aceitou um caminho com letra de unidade (app/workspace.js:2138–2147,2220–2226,2244–2248).

**Spec afetada:** [Projetos · R11 e R18](projetos/requirements.md)

**Pergunta:** No Linux, quais operações devem aceitar caminhos locais absolutos como /home/exemplo/Projetos/App, tanto digitados quanto escolhidos pelo diálogo?

**Impacto:** Define se a rejeição do caminho em Criar ou Abrir é uma divergência da regra de produto. A confirmação do escopo não comprova funcionamento da janela.

✅ Respondida quanto ao tratamento documental em 19/12/2026. A validação da janela continua pendente.

**Resposta:**

> Registre a divergência de caminhos no Linux como achado para a revisão geral: o resultado da função isolada é evidência parcial, ainda falta conferir a janela em Linux.
