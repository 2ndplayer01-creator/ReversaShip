# Modelo lógico de dados

```mermaid
erDiagram
WORKSPACE ||--o{ PROJETO : registra
WORKSPACE ||--o{ CONTA : conhece
PROJETO ||--o{ SESSAO : contextualiza
PROJETO ||--o{ TAREFA : organiza
TAREFA o|--o{ TAREFA : parent
TAREFA ||--o{ EVENTO : acompanha
PROJETO ||--o{ DOCUMENTO : apresenta
DOCUMENTO ||--o{ PERGUNTA : agrupa
PROJETO ||--o{ ATUALIZACAO : controla
PROJETO ||--o| POLITICA : consulta
WORKSPACE ||--o{ COPIA : inventaria
WORKSPACE { string arquivo PK }
PROJETO { string key PK
 string name
 string folder }
CONTA { string id PK
 string provider }
SESSAO { string token PK
 string project FK }
TAREFA { string id PK
 string parent FK
 string heldWith FK
 string status
 number archivedAt }
EVENTO { string id PK
 string traceOwner FK
 string state }
DOCUMENTO { string caminho PK
 string texto }
PERGUNTA { string id PK
 string status }
ATUALIZACAO { string id PK
 object completed }
POLITICA { string revision PK
 string mode }
COPIA { string name PK
 boolean latest }
```

🟡 INFERIDO. As chaves representam identidade lógica no escopo do projeto, sessão ou documento. As relações não implicam restrições SQL. Cópias são observadas no disco, documentos vêm da saída do motor e tarefas são projetadas na interface. Eventos podem ser transitórios. [Campos e tipos](data-dictionary.md).