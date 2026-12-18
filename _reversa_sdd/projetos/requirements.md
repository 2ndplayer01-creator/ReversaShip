# Pastas, visibilidade e espaço no PC · Requisitos

## Responsabilidades e regras

🟢 **R01** · Separar a visibilidade de cada entrada da classificação da pasta (app/project-list.js · tree e visible).

🟢 **R02** · Proteger a cópia completa mais recente e revalidar o descarte individual (desktop/storage.cjs · recycle).

🟢 **R11** · Distinguir a seleção de raiz da liberação de subpasta (desktop/main.cjs · pick-folder).

🟢 **R12** · Limitar a limpeza automática ao cache de páginas reconhecido (desktop/storage.cjs · startupCache).

## Requisito não funcional

🟢 A medição limita cada árvore a dez mil descendentes e protege itens não verificáveis (desktop/storage.cjs · measure).

## Critérios de aceitação

- 🟢 R01a · Dado um grupo com dois projetos, quando apenas um é marcado e a escolha é salva, então só esse filho aparece e o grupo permanece.
- 🟢 R01b · Dado um grupo sem folhas visíveis, quando a árvore é filtrada, então o grupo desaparece e os cadastros permanecem.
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
