# Tarefas e filtros da Casa de máquinas

```mermaid
flowchart TD
A[Registro] --> B{Arquivado fora da sessão}
B -->|Sim| C[Arquivados]
B -->|Não| I{Retida por heldWith}
I -->|Sim| J[Não exibir isoladamente]
I -->|Não| D[Classificar ação e histórico]
A --> E{Ramo arquivado ou encerrado}
E -->|Sim| F[Omitir na Casa de máquinas]
E -->|Não| G{Passo futuro ou concluído}
G -->|Sim| F
G -->|Não| H[Evento elegível]
```
