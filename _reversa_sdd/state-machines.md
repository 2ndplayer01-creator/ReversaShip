# Estados observáveis

As transições resumem condições de apresentação. Uma tarefa com resultado ainda pode ter pendências.

```mermaid
stateDiagram-v2
    [*] --> Pendente
    Pendente --> EmAndamento : início autorizado
    EmAndamento --> Aguardando : pergunta
    Aguardando --> EmAndamento : resposta
    EmAndamento --> Pausada : pausa
    EmAndamento --> Interrompida : interrupção
    Pausada --> Arquivada : elegível
    Pendente --> Arquivada : elegível
    Arquivada --> Disponivel : restaurar
    Disponivel --> EmAndamento : retomar
    EmAndamento --> Encerrada : entrega validada
```

Em app/work-manager.js, waiting também reconhece Aguarda tarefa vinculada, Para continuar, Aguarda sua resposta, Bloqueada, Conferir registro e Revisão disponível. Sugerida alimenta Sugestões. Arquivada é uma projeção de archivedAt. Encerrado pela sessão é outro marcador de fechamento em roomFilter.

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> saved : resposta válida
    saved --> applied : contexto confirma incorporação
    pending --> pending : versão divergente recusada
```

A revisão é recalculada de questions.md em desktop/documentation-review.cjs. Uma atualização em desktop/updates.cjs segue o plano, com possibilidade de resultado incerto.

```mermaid
stateDiagram-v2
    [*] --> Revisao
    Revisao --> Operacao : autorização válida
    Operacao --> Incerta : sem confirmação
    Incerta --> Consulta : conferir resultado
    Operacao --> Verificacao : ativação
    Verificacao --> Retorno : falha com retorno permitido
    Retorno --> VerificarRetorno
    Verificacao --> Concluida : sucesso
```