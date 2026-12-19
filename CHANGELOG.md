# Notas de versão

## 0.2.4

- **Importação do GitHub.** Em **Iniciar projeto**, cola a URL ou escolhe um repositório da conta conectada. O app prepara a cópia numa pasta nova ou vazia antes de abrir. Também dá pra criar ou reutilizar um fork de um projeto público compatível.
- **Projetos com Git.** Confere a raiz, a branch e os remotos antes de vincular. Vincular não envia teu código. O primeiro envio de um projeto novo ainda exige um repositório vazio.
- **Avisos pelo MCP.** Um cliente autorizado pode te avisar quando uma tarefa já iniciada tem uma pergunta, termina, falha ou é interrompida. Ele não responde nem aprova nada por ti. Depois de reiniciar a ponte, refaz a inscrição.
- **Tutorial e Vercel.** A calculadora continua no centro do tutorial, agora com exemplos fictícios de GitHub e MCP. O guia opcional da Vercel em **Ambiente e produção** não faz login, não envia código e não inicia um deploy automático.
- **Correções.** Aprovações simultâneas pelo MCP ficam separadas, interrupções do Antigravity deixam de aparecer como conclusões e a busca na documentação destaca a linha certa até em blocos de código.

### Como a versão foi testada

- **Windows x64.** Na rodada direcionada de empacotamento, atualização, GitHub e tutorial, 85 testes passaram, um de AppImage foi pulado e nenhum falhou. A rodada completa registrada no desenvolvimento teve 502 aprovações, 6 testes pulados e nenhuma falha. O tutorial percorreu 84 passos em zoom de 100% e 200% nessa etapa.
- **Linux x64.** Passaram 52 testes direcionados. Um teste exclusivo de Windows foi pulado. O AppImage e os componentes extraídos foram verificados sem abrir a interface gráfica.
- **Atualização.** Em simulação, o atualizador da 0.2.3 reconheceu os dois pacotes da 0.2.4 e seus arquivos de verificação. A instalação da 0.2.4 pelo aviso do app ainda precisa de um teste real.
- **Conexões experimentais.** Os testes não comprovam login, cota nem execução real em Claude, OpenRouter ou Google Antigravity.

## Versões anteriores

- [0.2.3: notas e downloads para Windows e Linux x64](https://github.com/2ndplayer01-creator/ReversaShip/releases/tag/v0.2.3)
