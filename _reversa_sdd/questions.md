# Perguntas para validação · ReversaShip 0.1.40

Q01 permanece aberta por orientação do responsável. UNC e unidades mapeadas seguem sem homologação. A validação da letra após resolução está no código (app/workspace.js:2193 e desktop/projects.cjs:15–21). Q02 registra a resposta histórica da 0.1.36. Não informe dados de conta ou caminhos reais.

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
