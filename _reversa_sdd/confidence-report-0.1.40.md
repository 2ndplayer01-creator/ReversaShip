# Revisão independente · ReversaShip 0.1.40 para Windows

17/12/2026 · reversa-reviewer · Nível completo · Antes da atualização editorial conjunta

**Principal risco documental** — O roteiro da 0.1.36 deixa de explicar em quais momentos a interface apenas lê, grava uma receita, consulta o servidor ou ativa uma versão. Corrigir primeiro os limites de autorização e de evidência. A revisão é estática e local. Não executei suítes do produto, instalação, login, rede, GitHub, SSH, ativação ou publicação.

## Discrepâncias por prioridade

As linhas documentais se referem à entrada preservada em `.reversa/backups/reviewer-040.zip` ou aos dois arquivos da raiz, mantidos intactos. Caminhos documentais sem prefixo são relativos a `_reversa_sdd`. P1 indica risco de orientação operacional incorreta. P2 indica informação funcional ausente ou desatualizada. As prioridades são recomendações editoriais.

| Prioridade | Documento e linhas | Evidência da 0.1.40 e correção proposta |
|---|---|---|
| P1 | Raiz README.md:1–9,19–31 e confidence-report.md:16–35 | package.json:3,6,9–12,55–65 identifica a versão, pacote privado, suíte e instalador NSIS x64. Datar os resultados antigos, inclusive 40 e 196 testes e comparação de 7.453 arquivos. Registrar os 232 casos do operador separadamente. Empacotar, instalar e publicar são etapas distintas. Publicação da 0.1.40 sem confirmação. |
| P1 | README.md:16,48 e integracoes/design.md:13 | Explicar Cancelar em Contas conectadas. Fechar o navegador não confirma cancelamento. O formulário identifica a tentativa e o serviço aguarda a liberação. Preservar a conta se a autorização venceu a corrida (app/workspace.js:2873–2883, desktop/account-login.cjs:35–55,66–83 e test/account-login.test.cjs:57–88). |
| P1 | permissions.md:12 e integracoes/contracts.md:5 | Distinguir vinculação, escolha e envio. A sugestão pode ser salva automaticamente. Sem origin, conferir conta proprietária, repositório privado vazio, escrita e Actions. Um 404 inconclusivo não autoriza criação. Rever branch e commit antes do envio. Com origin, comparar conta, URL, branch e commit (app/workspace.js:2943–2961, test/github-first.test.cjs:57–149 e desktop/github.cjs:202–204). |
| P1 | integracoes/design.md:15–17 e code-analysis.md:70–72 | Documentar servidor ou apelido, pasta absoluta na raiz Git, porta e chave opcionais e identidade conhecida pelo OpenSSH. Conectar prepara a cópia local. O envio simples exige teste do commit e transfere uma referência sem ativar. Receita gerenciada bloqueia esse atalho (desktop/projects.cjs:42–98, desktop/main.cjs:203–205,313–335 e desktop/delivery.cjs:189–212). |
| P1 | README.md:28–40 e flowcharts/integracoes.md:8–13 | Incluir Trabalho → Preparar deploy. Preparar do zero grava a receita local quando ausente, preserva a existente e exige commit para revisão. Distinguir manual, automático e executor na pasta com SHA-256 aprovado por destino. Revisar deploy lê o commit local. Conferir servidor por SSH é uma consulta separada. O ensaio bloqueia ativação e uma operação incerta exige consulta (app/deploy.js:45–97,110–129 e desktop/deploy.cjs:37–105,113–135). |
| P1 | architecture.md:11–20, c4-containers.md:6–13 e permissions.md:13 | Incluir Deploy local e servidor HTTP privado em 127.0.0.1. Separar desenvolvimento, preparação, ativação de saída estática com index.html, verificação, retorno e desligamento. Backend não inicia por esse fluxo. A pergunta de túnel não libera acesso público. A instância padrão não tem conector (app/local-production.js:61–87, desktop/main.cjs:206–223, desktop/local-access.cjs:9–22 e desktop/local-web.cjs:8,83–126). |
| P1 | projetos/design.md:14, questions.md:5–15 | Conservar Q01. A mensagem menciona rede, mas a validação exige letra após resolução (app/workspace.js:2193 e desktop/projects.cjs:15–21). UNC e unidade mapeada permanecem sem homologação. |
| P2 | README.md:16–24 e flowcharts/projetos.md:5–12 | Explicar a configuração inicial do instalador de uso geral. Na primeira abertura o app tenta usar ou criar C:\Projetos por padrão, oferece outra pasta ou saída em caso de falha e reaproveita a base salva. Atualizações com estado anterior não disparam o tutorial automático (desktop/project-base.cjs:5–46, desktop/main.cjs:29–38,526–528 e test/project-base.test.cjs:30–73). |
| P2 | trabalho/design.md:13–19, design-system/design-system.md:5–16 e flowcharts/trabalho.md:5–15 | Acrescentar Ajuda → Tutorial offline sobre a mesma janela. A cena é local, com clique sinalizado e movimento reduzido. Voltar, Pular e Esc não concluem. Apenas o avanço final conclui. Entrega aparece no último capítulo (app/tour.js:1–58,61–76,110–162 e test/tutorial.test.cjs:15–83). Corrigir a âncora das abas também em code-analysis.md:38 para app/workspace.js:1880–1887. |
| P2 | README.md:26–40 e user-stories/interface-windows.md:7–11 | Explicar “Como funcionam os fluxos” como leitura expansível em Trabalho, com estado preservado no redesenho e escolha fora do guia. Distinguir 41 explicações do guia e 38 percursos do filme (app/workspace.js:6108–6110,6123–6153 e o adendo de evidências da 0.1.40). |
| P2 | documentacao/design.md:13–22 e state-machines.md:22–30 | Acrescentar mapa de áreas, arquivos ausentes, busca por linha e diferença entre nível declarado e conclusão comprovada (app/sdd-map.js:65–101 e desktop/document-metadata.cjs:25–43). |
| P2 | Raiz CREDITOS.md:1–7,13–26 e dependencies.md:5–15 | Atualizar a versão da interface. Incluir a adaptação offline do layout de Calculator, Aaron Kuyucu, copyright 2026, MIT, revisão 2e5a6f21fe7c946f51a5b13744b427f98027ce59. Preservar o aviso integral em app/tour-calculator-LICENSE.txt:1–7 e seguintes. As versões diretas coincidem com package.json:14–25 e scripts/prepare-github.ps1:2. O aviso da calculadora não define licença da interface. |
| P2 | inventory.md:1–15 e traceability/code-spec-matrix.md:3,79–89 | Substituir o retrato corrente de 91 por 111 arquivos nos quatro diretórios, incluindo 27 arquivos de teste, 26 selecionados por npm test. Não listar .npmrc ou .gitignore como presentes nesta cópia. As contagens de 72 e 91 são históricas. |

## Evidência fornecida pelo operador

- [Evidência do operador](adendo-0.1.40.md#evidência-e-limites), linhas 3–7. Passaram 232 testes de npm test, que exclui desktop.test.cjs. Os ensaios separados em Electron offscreen com perfis vazio e preenchido registram 112 paradas e 38 percursos, encerramento sem conclusão, conclusão final explícita, perfil e rascunho preservados e zero IPC no tutorial. Não comprovam a suíte completa com janela ou a experiência visual com foco real.
- Linhas 3, 9 e 11. O guia apresentou 41 explicações sem controles internos. A sequência de login A cancelada → B concluída foi simulada. O operador confirmou o cancelamento por ID no App Server real sem abrir navegador. Isso não comprova login real de ponta a ponta.
- Linha 3. O operador registrou SSH real A → B → A da calculadora estática em pasta de teste, fora de produção. Registrou também ativação, retorno e desligamento locais em loopback. Permanecem sem confirmação túnel público, configuração inicial de GitHub e SSH em Windows totalmente limpo e publicação da 0.1.40. Não extrapolar para homologação geral.

## Revisão por área e rastreabilidade

Foram lidos os 51 documentos, incluindo 15 canônicos, cinco contratos e 31 globais, mais README.md e CREDITOS.md da raiz. Todas as cinco áreas têm requisitos, desenho, verificações e contrato. [Matriz de fontes](traceability/code-spec-matrix.md) ampliada em 20 arquivos e [impacto](traceability/spec-impact-matrix.md) atualizado. Os oito itens históricos fora do contrato permanecem inventariados. Associação de arquivos não mede cobertura de testes.

| Área | Resultado da comparação |
|---|---|
| [Projetos](projetos/requirements.md) | R01/R02/R11/R12 têm cenários. domain.md:10 agrupa limpeza e descarte sob R02. Separar R12 na edição. R18 cobre a base inicial. |
| [Tarefas](tarefas/requirements.md) | R03/R04/R13 coerentes com app/project-list.js:104, app/work-manager.js:172 e app/workspace.js:5950–5957. Guia e tutorial ficam fora do registro de execução. |
| [Trabalho](trabalho/requirements.md) | R05/R06/R14 mantidos (app/workspace.js:590, desktop/interpreter/index.cjs:13 e desktop/sessions.cjs:31–41). R19–R20 distinguem demonstração e leitura. |
| [Documentação](documentacao/requirements.md) | R07/R08/R15 mantidos (desktop/documentation-review.cjs:41, desktop/projects.cjs:306 e app/documentation.js:5). R21 cobre mapa e busca. |
| [Integrações](integracoes/requirements.md) | R09/R10/R16/R17 mantidos. domain.md:18 reúne três operações sob R10. Separar envio, transferência e atualização. R22–R27 detalham os controles omitidos. |

## Confiança documental

Uma unidade de contagem por regra R01–R27, por prioridade técnica original das cinco áreas e por questão Q01–Q02. Os dez requisitos novos têm evidência direta. Prioridades, ordem proposta de testes e intenção dos ADRs continuam inferidas. Repetições, cenários, ADRs e associações da matriz não entram como novas regras.

| Spec | 🟢 | 🟡 | 🔴 | Confiança |
|---|---:|---:|---:|---:|
| Projetos | 5 | 1 | 1 | 78,57% |
| Tarefas | 3 | 1 | 0 | 87,50% |
| Trabalho | 5 | 1 | 0 | 91,67% |
| Documentação | 4 | 1 | 0 | 90,00% |
| Integrações | 11 | 1 | 0 | 95,83% |
| **Total** | **28** | **5** | **1** | **89,71%** |

Dos 34 itens, 82,35% estão confirmados, 14,71% inferidos e 2,94% em aberto. Confiança ponderada = (28 + 5 × 0,5) / 34. O índice anterior de 85,42% usava 24 itens. A mudança de denominador impede interpretar o aumento como melhora operacional.

## Histórico e retomada

- Três vínculos da matriz passam de 🟡 para 🟢 por referência direta em R22 e R23 (desktop/account-login.cjs:66–83, desktop/github-first.cjs:44–87 e app/github.js:84–145). Nenhuma mudança de classe nas 17 regras anteriores. Dez inclusões. Revisão local, sem engine externa.
- [Perguntas](questions.md) e [lacunas](gaps.md) preservam duas perguntas existentes, zero novas, uma resposta histórica e uma pendência. Q02 passou de 🔴 para 🟢 na rodada anterior apenas quanto ao alcance do relato da 0.1.36. A orientação recebida nesta rodada mantém Q01 aberta.
- Nível completo e modo chat em .reversa/state.json. Granularidade vazia em .reversa/config.toml:111–116, sem substituição em config.user.toml. Mantida a organização por funcionalidade observada. Não há surface.json para comparar módulos e sugestão do Scout. A conferência usou a árvore local. Não havia pasta OpenAPI. O servidor estático local não estabelece uma API pública de negócio.
- Esta cópia não traz completed e pending que comprovem as cinco fases de descoberta. O nível declarado e a presença dos arquivos são verificáveis separadamente. Nenhuma fase foi marcada por inferência.
- Retomar pela tabela de prioridades para a edição conjunta dos globais, README e créditos. As linhas de referência anteriores estão no backup dos 51 documentos. Manter a distinção entre resultados do operador e verificações desta revisão.
