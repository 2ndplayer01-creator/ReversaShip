# C4 nível 2 · Processos e armazenamento

```mermaid
flowchart LR
subgraph Electron
 UI[Janela HTML CSS JS] <-->|Métodos e eventos| B[Preload]
 B <-->|IPC| M[Processo principal Node]
 UI -->|Mensagem| F[Quadro Mermaid]
 M --> V[Janela do site local]
end
M <-->|JSON| S[(Estado local)]
M <-->|Markdown e configuração| A[(Pasta do projeto)]
M -->|Processos| C[Executores e ferramentas locais]
M -->|HTTPS| D[APIs externas]
M <-->|HTTP local MCP| E[Ponte stdio]
M --> F[Servidor estático local]
F --> G[Túnel opcional]
```
