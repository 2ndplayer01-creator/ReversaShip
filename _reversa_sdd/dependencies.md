# Dependências declaradas em package.json

| Distribuição | Versão | Papel |
|---|---|---|
| @modelcontextprotocol/sdk | 1.32.3 | Servidor MCP e transporte local |
| zod | 4.6.7 | Validação de entradas MCP |
| reversa | 1.3.7 | Motor de Sandeco Macedo |
| @openai/codex | 0.177.4 | Execução de sessões |
| js-yaml | 4.3.3 | YAML |
| lucide | 1.89.0 | Ícones |
| markdown-it | 15.0.3 | Markdown |
| electron | 45.6.2 | Desktop (desenvolvimento) |
| electron-builder | 26.18.0 | Empacotamento (desenvolvimento) |
| mermaid | 12.4.1 | Diagramas, incluído como recurso adicional |
| playwright-core | 1.63.0 | Ferramentas de desenvolvimento |

O manifesto fixa ainda @electron/asar 4.3.4 com glob 14.0.6, tar 8.0.2 e minimatch 11.0.12 para a faixa indicada em overrides. O pacote inclui app e desktop sem ASAR e exclui desktop/environments. As versões descrevem a fonte, sem atestar instalação no Windows.
