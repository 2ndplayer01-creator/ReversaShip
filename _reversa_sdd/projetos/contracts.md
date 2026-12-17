# Pastas, visibilidade e espaço no PC · Contratos locais

🟢 scan retorna filhos da raiz. pick-folder sem chave retorna diretório validado ou null no cancelamento. register recebe key, name, folder, create e allowCode.

🟢 storage recebe a chave e retorna cache, backups, free, previous e blocked. storage-review aceita chave e nome. A operação retorna false ao cancelar, true após a Lixeira ou erro se a revisão mudar.

🟢 Fontes · `app/workspace.js`, `app/project-list.js`, `desktop/projects.cjs`, `desktop/storage.cjs`, `desktop/main.cjs`, `app/storage.js`