# Créditos e licenças

O código do **ReversaShip**, de **Ericno1 e colaboradores**, é disponibilizado sob a [licença MIT](LICENSE).

O aplicativo integra o [Reversa](https://github.com/sandeco/reversa), de **Sandeco Macedo**. O método, os fluxos e os especialistas são do Reversa, um projeto separado com [sua própria licença MIT](https://github.com/sandeco/reversa). O ReversaShip fornece a interface Windows e a integração; não é autor do método. Esse crédito não implica suporte ou endosso do ReversaShip por Sandeco.

As dependências e os materiais de terceiros seguem suas próprias licenças. A marca `private` no manifesto do app impede publicação acidental no npm; ela não restringe a licença do código.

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

Antes de distribuir o instalador a terceiros, confira os avisos de redistribuição no pacote, inclusive os do GitHub CLI. A licença desta interface está no arquivo LICENSE do ReversaShip.
