# ADR 001 · Separar visibilidade e cadastro

🟡 INFERIDO. A intenção provável é permitir reduzir a lateral sem perder vínculos ou sessões. A evidência é a separação de tree e visible em app/project-list.js e a gravação de hiddenProjects em chooseProjects. A consequência observável é que uma pasta invisível pode continuar ocupada e bloquear limpeza. A data e a motivação da decisão original permanecem inferidas.
