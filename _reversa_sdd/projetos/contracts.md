# Pastas, visibilidade e espaço no PC · Contratos locais

🟢 scan retorna filhos da raiz. pick-folder sem chave retorna diretório validado ou null no cancelamento. register recebe key, name, folder, create e allowCode.

🟢 storage recebe a chave e retorna cache, backups, builds, free, previous e blocked. storage-review aceita chave e nome. A operação retorna false ao cancelar, true após a Lixeira ou erro se a revisão mudar.

🟢 Fontes · `app/workspace.js`, `app/project-list.js`, `desktop/projects.cjs`, `desktop/storage.cjs`, `desktop/main.cjs`, `app/storage.js`

🟢 projectBase devolve a pasta ou null na desistência. Sem base, o app sai antes de abrir a janela. boot transmite rootFolder e firstUse (desktop/main.cjs:388–390,735–737).

🟢 R28 · recover recebe busy e protectedPaths e devolve a quantidade removida. Zero também ocorre quando a verificação do registro falha (desktop/managed-artifacts.cjs:251–262).
