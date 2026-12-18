# Confiança e limites · ReversaShip 0.1.36

**Nível Completo** · Cinco especificações por funcionalidade, com requisitos, desenho, verificações e contratos. Os totais contam uma vez cada regra identificada R01 a R17, a classificação técnica de prioridade de cada especificação e cada uma das duas perguntas de validação, inclusive após resposta. Exemplos, repetições, diagramas e associações da matriz não entram novamente.

| Especificação | 🟢 Confirmado | 🟡 Inferido | 🔴 Lacuna | Confiança |
|---|---:|---:|---:|---:|
| Projetos | 4 | 1 | 1 | 75% |
| Tarefas | 3 | 1 | 0 | 87,5% |
| Trabalho | 3 | 1 | 0 | 87,5% |
| Documentação | 3 | 1 | 0 | 87,5% |
| Integrações | 5 | 1 | 0 | 91,67% |
| Total | 18 | 5 | 1 | 85,42% |

Dos 24 itens, 75% são confirmados, 20,83% inferidos e 4,17% lacunas, com arredondamento. O índice ponderado soma os confirmados e metade dos inferidos e divide por 24. Não mede a taxa de sucesso no Windows.

## Evidências desta extração local

- Quatro testes de test/project-list.test.cjs passaram localmente. Cobrem hierarquia, caixa de nomes, grupos vazios, projetos aninhados, filtros e preservação do registro.
- Cinco verificações em memória de busy em desktop/storage.cjs passaram para repouso, aprovação pendente, ativação sem verificação, verificação concluída e turno ativo. Não houve acesso a cache nem a cópias reais.
- test/storage.test.cjs e test/updates.test.cjs foram consultados como fonte. As duas suítes não foram executadas. Não há evidência aqui de operação real da Lixeira, restauração, servidor, instalação, credenciais, produção ou publicação.
- A revisão é local. Não houve envio a outro provedor para revisão cruzada. Sem histórico Git, os dois ADRs são inferências. A aparência visual e a renderização dos diagramas não foram testadas.
- A matriz da extração original inclui 72 arquivos, dos quais 25 têm referência direta, 39 têm associação funcional inferida e 8 ficam fora do contrato. A cobertura estimada de associação é 88,89%. A matriz de impacto cobre as cinco áreas. Não há API HTTP própria identificada para OpenAPI.
- Não havia ciclo forward com itens de regressão nem adendos para reconciliar. Não se pode inferir ausência de regressões a partir dessa verificação.

## Retomada da revisão

[Q01](questions.md) permanece aberta sobre caminhos UNC no Windows.

**Q02 · 🔴 → 🟢**. O responsável confirmou o alcance da verificação de 17/12/2026. O Codex funcionou em conta já conectada no Windows para consultar o catálogo, iniciar Documentar o app, responder à entrevista e gerar os documentos. Nenhum novo login foi testado. Não foi localizado atestado formal das integrações nem homologação operacional de GitHub, Compose ou SSH nos registros revisados. A confirmação se refere ao alcance do relato.

O responsável também informou que uma reconstrução limpa e 40 testes automatizados passaram em outra cópia, incluindo simulações de atualização. Esses resultados não foram reproduzidos nesta extração e não certificam produção.

## Revisão editorial após a recuperação dos testes

O [registro das rodadas](../manutencao.md#rodada-original) distingue a execução original de 40 casos, a comparação do pacote e a inspeção visual. Após recuperar os 19 arquivos, a suíte sem janela passou nos 196 casos, incluindo os anteriores. A execução com janela foi parcial. Esses resultados posteriores não alteram a classificação das evidências do Reversa.