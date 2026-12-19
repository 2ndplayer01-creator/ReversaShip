# C4 nível 1 · Contexto

```mermaid
flowchart LR
U[Pessoa usuária] -->|Escolhas e respostas| S[ReversaShip desktop]
M[Manutenção] -->|Revisão e autorização| S
S -->|Skills e artefatos locais| R[Reversa de Sandeco Macedo]
S -->|Sessões| C[Codex, Antigravity, Claude, OpenRouter ou Ollama]
A[Cliente MCP no mesmo computador] <-->|Fluxos e avisos| S
S -->|Exposição opcional| T[Cloudflare Tunnel]
S -->|Arquivos e diálogos| W[Windows ou Linux]
S -->|Git e API| G[GitHub]
S -->|Compose| D[Docker local]
S -->|Git e SSH| P[Destino de produção]
```
