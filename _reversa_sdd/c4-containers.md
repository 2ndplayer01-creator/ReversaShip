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
M -->|Processos| C[Codex e ferramentas locais]
```
