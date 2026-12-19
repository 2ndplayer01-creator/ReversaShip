# Pastas, visibilidade e espaço no PC · Desenho técnico

## Interface e dependências

🟢 `app/workspace.js`, `app/project-list.js`, `desktop/projects.cjs`, `desktop/storage.cjs`, `desktop/main.cjs`, `app/storage.js`

- 🟢 tree(base, folders, projects, current, scan) → linhas e chaves de grupos
- 🟢 visible(rows, hidden) → árvore filtrada
- 🟢 folderAt(input) → Promise de diretório real
- 🟢 recycle(root, name, blocked, confirm, trash) → Promise booleana ou erro

## Fluxos e alternativas

🟢 Em app/workspace.js (runFolderScan, localProjectForm, chooseProjects), criar combina a pasta pai com um nome válido. Abrir usa a pasta exata e reaproveita só um cadastro do mesmo caminho, mesmo que a varredura a trate como grupo. Criar recusa grupo existente ou a própria base (app/workspace.js:2244–2286 e app/project-list.js:12–30). O seletor desktop cancelado devolve null. Embora o formulário mencione rede, folderAt exige caminho absoluto real de diretório com letra de unidade no Windows. Com chave de projeto, pick-folder admite apenas descendente e devolve um padrão relativo terminado em /**.

🟢 discover ignora links de diretório, dependências, saídas e diretórios técnicos. Tolera EACCES, EPERM e ENOENT em filhos. A varredura compara nomes sem distinguir caixa. Uma pasta com documentos md, txt ou pdf, sem entrada própria e com pelo menos dois filhos com entrada pode suscitar dúvida de agrupamento. Uma entrada aninhada pode exigir decisão entre parte e projeto independente. O histórico de nomes novos não é um inventário de exclusões.

🟢 tree preserva diretórios intermediários sob a base. Um projeto externo aparece solto ou agrupado sob o ancestral indicado por groupBase (app/project-list.js:33–81). Um grupo com trabalho próprio, decisão de projeto ou ponto de entrada pode também ter uma folha própria. Salvar em Projetos no menu altera IDs ocultos. Grupos admitem seleção parcial e a marcação em bloco alcança descendentes. Grupos vazios somem. Mostrar todos recompõe a seleção e Mostrar projetos ocultos recupera o diálogo quando a lateral fica vazia.

🟢 Em desktop/storage.cjs, startupCache só tenta limpar o cache HTTP da sessão local correspondente. Perfil divergente, links, arquivos desconhecidos ou erro protegem o cache. Trabalho, aprovação, transferência ou atualização incerta podem adiar a limpeza. O painel Espaço no PC separa espaço livre, cache e cópias. inventory limita a medição a 10 mil descendentes por item. Uma candidata precisa ser padrão, anterior à completa mais recente e sem prefixo de data posterior. A revisão verifica ZIP e SHA-256 de programa e perfil nas duas cópias, solicita confirmação nativa e repete as verificações e a comparação de assinaturas. Mudança, cancelamento ou atividade impedem o descarte. Só a escolhida segue à Lixeira. O espaço pode continuar ocupado até o esvaziamento.

## Estado e sinais observáveis

- 🟢 Projeto · Chave textual no mapa projects. name e path identificam a entrada visual, folder é o diretório registrado no desktop. openedManually, production, github e stage são opcionais. hiddenProjects é uma lista de IDs, vazia por padrão.
- 🟢 Varredura · version 1, known por chave normalizada, order de chaves, latest com dirs e files novos, questions e decisions por chave. Uma escolha explícita group, project ou part precede a heurística.
- 🟢 Cópia · name textual, at em milissegundos e bytes numéricos ou nulos. complete indica pares presentes, standard restringe nomes, latest marca a completa mais recente e reviewable permite revisão. blocked vale para todos os projetos.

[Fluxograma](../flowcharts/projetos.md) · [Contratos](contracts.md)

## Revisão 0.1.40

🟢 R18 · desktop/main.cjs:735–737 calcula firstUse antes de persistir a base. Uma base, visualização, conta, projeto ou sessão prévia impede o primeiro uso automático. desktop/project-base.cjs:37–58 reaproveita o cadastro e desfaz a alteração em memória se salvar falhar. A escolha alternativa também passa pela validação de pasta. Q01 continua aberta.

🟢 R28 · Ao abrir, o desktop registra a ocupação anterior à recuperação das sessões. Se estava livre, chama recover com o perfil, a base e as pastas de projeto protegidas. O registro .ready identifica uma compilação selada. A verificação inclui proprietário, processos, conteúdo e conflito de caminhos. A decisão vale para cada diretório (desktop/managed-artifacts.cjs:159–218,251–262). A pausa da entrega 002 continua registrada.

🟢 R11 e R18 · A seleção pelo diálogo preenche o campo do formulário. No Windows, folderAt exige unidade após realpath. No Linux, a escolha da base inicial usa uma rotina própria (app/workspace.js:2220–2226,2244–2248, desktop/projects.cjs:15–22 e desktop/project-base.cjs:7–28).

🟡 Q03 · Em ensaio isolado, absoluteFolder devolveu texto vazio para /home/exemplo/Projetos/App e aceitou a sintaxe de unidade e UNC (app/workspace.js:2138–2147). O efeito na janela de Criar e Abrir no Linux permanece sem confirmação. A revisão geral deve distinguir digitação e seleção pelo diálogo.
