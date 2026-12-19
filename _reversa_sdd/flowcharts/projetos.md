# Pastas, visibilidade e espaço no PC

```mermaid
flowchart TD
A[Selecionar pasta] --> B{Finalidade}
B -->|Criar| C[Pai e novo nome]
B -->|Abrir| D[Caminho exato e agrupamento opcional]
B -->|Permitir edição| E[Subpasta validada]
D --> F[Visibilidade por ID]
G[Abertura do app] --> X[Resolver base antes da janela]
X -->|Base disponível| H{Cache seguro e ocioso}
H -->|Sim| I[Limpar cache HTTP]
H -->|Não| J[Preservar ou adiar]
K[Revisar cópia anterior] --> L{Pares íntegros e confirmação}
L -->|Sim| M{Revalidação sem mudança}
M -->|Sim| N[Lixeira]
L -->|Não| J
M -->|Não| J
X -->|Cancelamento| Y[Sair]
X -->|Base válida e sem atividade prévia| Z[Verificar temporários registrados]
```
