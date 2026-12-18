# Créditos e escopo da cópia privada

Nota editorial de preparação do código-fonte. A documentação técnica foi solicitada ao próprio ReversaShip em uma cópia isolada.

O **ReversaShip 0.1.41** é uma interface Windows para trabalhar com o [Reversa](https://github.com/sandeco/reversa) de **Sandeco Macedo**. O motor Reversa 1.3.7 tem distribuição própria, sob licença MIT, com o aviso de copyright de 2026 de Sandeco. O método, seus fluxos e especialistas são do Reversa de Sandeco. O ReversaShip oferece a interface Windows e a integração com o motor; não é autor da metodologia. A autoria do motor não implica autoria, suporte ou endosso desta interface.

O manifesto do ReversaShip marca o pacote como privado e não informa licença própria. Os avisos abaixo se referem às dependências. A licença de cada dependência se aplica a ela.

## Dependências diretas e ferramenta de empacotamento

| Componente | Versão | Licença declarada |
| --- | --- | --- |
| @openai/codex | 0.177.4 | Apache-2.0 |
| js-yaml | 4.3.3 | MIT |
| lucide | 1.89.0 | ISC e avisos MIT de Feather |
| markdown-it | 15.0.3 | MIT |
| reversa | 1.3.7 | MIT |
| electron | 45.6.2 | MIT |
| electron-builder | 26.18.0 | MIT |
| mermaid | 12.4.1 | MIT |
| playwright-core | 1.63.0 | Apache-2.0 |
| GitHub CLI | 2.106.1 | MIT |

As versões npm e as verificações de integridade constam em `package-lock.json`. Os avisos de licença da distribuição do Electron incluem os do Chromium. A distribuição de Mermaid tem avisos de terceiros. O pacote Windows do Codex inclui avisos para suas bibliotecas nativas.

Referências do [Codex CLI](https://github.com/openai/codex/blob/rust-v0.177.4/LICENSE) e do [GitHub CLI](https://github.com/cli/cli/blob/v2.106.1/LICENSE). O preparo do GitHub CLI confere o arquivo da versão fixada quando o baixa. A revisão de distribuição de binários é uma etapa separada.

## Calculadora do tutorial

A demonstração usa uma adaptação de [calculator](https://github.com/aaronkuy/calculator), de Aaron Kuyucu, sob licença MIT. O aviso e os termos acompanham o replay em [tour-calculator-LICENSE.txt](app/tour-calculator-LICENSE.txt). Os exemplos de conta, repositório e destino exibidos são fictícios.

Antes de distribuir o instalador a terceiros, confira os avisos de redistribuição no pacote, inclusive os do GitHub CLI. A licença MIT do motor Reversa não licencia esta interface.
