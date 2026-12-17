# Contas, permissões, ambiente e entregas

```mermaid
flowchart TD
A[Janela validada] --> B{Operação}
B --> C[Conta Codex e sessão]
B --> D[GitHub e confirmação do alvo]
B --> E{Plano de atualização}
E -->|Não| F[Revisão limpa e testada]
F --> G[Referência de entrega]
E -->|Sim| H[Conferência do plano e autorização]
H --> I[Etapas e verificação]
I --> J[Retorno quando aplicável]
```
