# Pastas, visibilidade e espaço no PC

```mermaid
flowchart TD
A[Selecionar pasta] --> B{Finalidade}
B -->|Criar| C[Pai e novo nome]
B -->|Abrir| D[Cadastro ou grupo]
B -->|Permitir edição| E[Subpasta validada]
D --> F[Visibilidade por ID]
G[Abertura do app] --> H{Cache seguro e ocioso}
H -->|Sim| I[Limpar cache HTTP]
H -->|Não| J[Preservar ou adiar]
K[Revisar cópia anterior] --> L{Pares íntegros e confirmação}
L -->|Sim| M{Revalidação sem mudança}
M -->|Sim| N[Lixeira]
L -->|Não| J
M -->|Não| J
```
