# Contas, permissões, ambiente e entregas

```mermaid
flowchart TD
A[Janela validada] --> B{Operação}
B --> C[Conta e sessão do executor escolhido]
B --> D[GitHub e confirmação do alvo]
D --> K[Vínculo, clone ou fork]
D --> L[Primeiro envio ou envio vinculado]
B --> M[Versão estática local]
M -->|Autorização separada| N[Túnel]
B --> O[Atualizar o aplicativo]
B --> E{Plano de atualização}
E -->|Não| F[Revisão limpa e testada]
F --> G[Referência de entrega]
E -->|Sim| H[Conferência do plano e autorização]
H --> I[Etapas e verificação]
I --> J[Retorno quando aplicável]
```
