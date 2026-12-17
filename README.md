# ReversaShip 0.1.36

Interface Windows para trabalhar com o [Reversa de Sandeco Macedo](https://github.com/sandeco/reversa). O motor é uma dependência separada. Veja os [créditos e as licenças declaradas](CREDITOS.md).

## Documentação da versão

O [índice da documentação](_reversa_sdd/README.md) reúne as quatro abas, os fluxos, a arquitetura e as especificações. O Reversa gerou os 51 documentos no ReversaShip 0.1.36 em uma cópia limpa. O [relatório de confiança](_reversa_sdd/confidence-report.md) informa os limites da análise. A [pergunta sobre pastas de rede](_reversa_sdd/questions.md) continua aberta. No Windows, a pasta resolvida deve ter letra de unidade.

Os documentos registram o momento da extração. A cópia de código contém o material de consulta. O estado de execução, as sessões, as contas e os comprovantes pertencem ao ambiente local e ficam fora do repositório. Uma cópia nova não herda automaticamente as tarefas e o estado de documentação do projeto original.

## Conferência do código-fonte

O Reversa produziu a documentação antes da recuperação de 19 arquivos de testes. O Codex atualizou o roteiro e as notas de escopo. As respostas originais foram preservadas.

### Como testar no Windows

A conferência usou Node.js 24.18.0 e npm 11.16.0. Em uma cópia limpa, rode `npm ci` para instalar as versões do lockfile. Execute `npm test` para a suíte sem janela. Reserve uma sessão de teste para `npm run test:desktop`, que abre janelas do Electron.

### Rodada original

- **Automação** — 40 testes passaram na cópia com os três arquivos de teste de projetos, armazenamento e atualizações. A rodada usou contratos simulados de atualização.
- **Pacote** — a reconstrução gerou o pacote Windows x64. O executável reconstruído abriu em perfil descartável. Os 7.453 arquivos da aplicação empacotada coincidiram com os instalados. A comparação se limitou ao conteúdo da aplicação.
- **Conferência visual** — na instalação foram conferidos o seletor de projetos, o inventário de espaço e a apresentação de tarefas e etapas. Na documentação, foi conferido o índice. A renderização individual dos diagramas ficou pendente.

### Suíte ampliada

Com os testes recuperados, **196 testes sem janela passaram**, sem falhas ou omissões. Essa suíte já inclui os casos da rodada de 40. Na suíte de janela, dois casos passaram em laboratório. Um verificou o guia durante o redesenho da tela e o outro conferiu a preservação de um rascunho ao arquivar. **A validação completa com janela permanece pendente.**

A fonte exclui perfis, instaladores, credenciais e receitas de clientes. O empacotamento para Windows x64 exclui os perfis de ambiente de versões anteriores.

Os testes simulados de integração não comprovam uma entrega real. Os fluxos automáticos de atualização pressupõem um destino preparado com o executor compatível. A seleção de pacote assinado para substituir um executor existente é condicionada ao estado da atualização. A primeira instalação em um servidor vazio não faz parte dessa operação.
