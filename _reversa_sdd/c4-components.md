# C4 nível 3 · Componentes

```mermaid
flowchart LR
subgraph Janela
 W[workspace] --> L[project-list e storage]
 W --> T[work-manager e progress]
 W --> D[documentation e diagram]
 W --> U[updates e github]
end
W <-->|reversaDesktop| H[main e preload]
subgraph Desktop
 H --> S[sessions]
 S --> I[interpreter e native-interactions]
 S --> P[providers e codex-approvals]
 H --> R[projects e edit-policy]
 H --> G[github e github-first]
G --> B[github-repositories, github-local e github-clone]
H --> K[mcp-server e mcp-observation]
H --> Y[local-web e local-access]
H --> Z[app-update]
S --> X[feature-reviews]
 H --> E[delivery e updates]
 H --> A[storage e store]
 S --> Q[documentation-review e work-records]
end
```
