# Trabalho, sessão e Casa de máquinas

```mermaid
flowchart TD
A[Escolha de trabalho] --> B{Exige cobertura ausente}
B -->|Sim| C[Aguarda documentação]
B -->|Não| D[Preparar pedido ou skill]
D --> E[Sessão e eventos]
E --> F{Retorno}
F -->|Pergunta| G[Resposta ou aprovação]
G --> E
F -->|Pausa| H[Retomada]
H --> E
F -->|Resultado| I[Validar evidências e registrar]
E --> J[Casa de máquinas]
```
