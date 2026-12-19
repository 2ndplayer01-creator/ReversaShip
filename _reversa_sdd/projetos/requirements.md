# Pastas, visibilidade e espaço no PC · Requisitos

## Responsabilidades e regras

🟢 **R01** · Separar a visibilidade de cada entrada da classificação da pasta (app/project-list.js · tree e visible).

🟢 **R02** · Proteger a cópia completa mais recente e revalidar o descarte individual (desktop/storage.cjs · recycle).

🟢 **R11** · Distinguir a seleção de raiz da liberação de subpasta (desktop/main.cjs:407–420 · pick-folder).

🟢 **R12** · Em startupCache, limpar somente o cache de páginas reconhecido (desktop/storage.cjs · startupCache).

## Requisito não funcional

🟢 A medição limita cada árvore a dez mil descendentes e protege itens não verificáveis (desktop/storage.cjs · measure).

## Critérios de aceitação

- 🟢 R01a · Dado um grupo com dois projetos, quando apenas um é marcado e a escolha é salva, então só esse filho aparece e o grupo permanece.
- 🟢 R01b · Dado um grupo sem folhas visíveis, quando a árvore é filtrada, então o grupo desaparece e os cadastros permanecem.
- 🟢 R01c · Ao abrir manualmente uma pasta agrupada, selecionar o caminho exato. Exibir projetos externos soltos por padrão e aceitar somente base de agrupamento ancestral (test/project-list.test.cjs:45–99).
- 🟢 R02a · Dado um par antigo íntegro e uma cópia mais recente íntegra, quando há confirmação sem mudança nem bloqueio, então só o antigo segue à Lixeira.
- 🟢 R02b · Dado um resultado de atualização incerto, quando a revisão tenta prosseguir, então a operação é bloqueada.
- 🟢 R11a · Dado um projeto registrado, quando o seletor interno recebe um descendente válido, então retorna padrão relativo com /**.
- 🟢 R11b · Dado o mesmo projeto, quando o seletor interno recebe a própria raiz, então a seleção é recusada.
- 🟢 R12a · Dado um perfil correspondente ocioso com cache válido positivo, quando o aplicativo abre, então clearCache é solicitado após nova conferência.
- 🟢 R12b · Dado um item desconhecido no cache, quando a inspeção falha, então o cache é preservado.

## Prioridade e rastreabilidade

🟡 Must para R01, R02, R11, R12 por controlarem o resultado principal do fluxo. Classificação técnica inferida.

🟢 `app/workspace.js`, `app/project-list.js`, `desktop/projects.cjs`, `desktop/storage.cjs`, `desktop/main.cjs`, `app/storage.js` · [Desenho](design.md) · [Verificação](tasks.md)

🔴 LACUNA · [Q01 · Pastas de rede](../questions.md) permanece aberta por orientação do responsável. O teste de letra após resolução em desktop/projects.cjs:15–21 não comprova suporte a UNC ou unidade mapeada. Ambos seguem sem homologação.

## Pasta padrão do sistema · 0.2.1

🟢 **R18** · Na primeira abertura, tentar usar ou criar a base padrão do sistema (`C:\Projetos` no Windows, `$HOME/Projetos` no Linux), salvo configuração de outra base. Se falhar, oferecer escolha ou saída. Preservar a base já salva e validar o acesso de acordo com o sistema. (`desktop/main.cjs`, `desktop/project-base.cjs`, `test/project-base.test.cjs`)

- 🟢 R18a · A base salva tem precedência. Sem base e com perfil anterior, persistir a sugestão sem abrir o assistente de primeiro uso (desktop/project-base.cjs:37–58).
- 🟢 R18b · Em perfil novo, cancelar a alternativa após falha encerra a abertura (desktop/main.cjs:735–737).

## Recuperação de temporários

🟢 **R28** · Separar o cache de R12 e as cópias de R02 da recuperação de diretórios temporários de compilação do desktop (desktop/main.cjs:743–751 e desktop/managed-artifacts.cjs:159–182,251–262).

- 🟢 R28a · Na recuperação, considerar apenas registros próprios prontos e íntegros, com processos encerrados, fora dos caminhos protegidos e sem atividade.
- 🟢 R28b · Diante de registro ausente, arquivo alterado ou dúvida sobre uso, conservar a pasta. A busca não se estende a outras raízes.

🟡 [Q03 · Achado para a revisão geral](../questions.md#q03--caminhos-locais-no-linux) · O teste isolado indica uma possível divergência no tratamento de caminhos POSIX em Criar e Abrir. Falta conferir a janela no Linux. R18 cobre a base inicial. A orientação documental preserva o fluxo existente.
