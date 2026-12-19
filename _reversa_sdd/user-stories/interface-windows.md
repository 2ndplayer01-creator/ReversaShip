# Histórias de uso · ReversaShip

🟡 INFERIDO a partir de objetivos observáveis. Os critérios correspondentes estão nas especificações.

| Perspectiva | Necessidade | Resultado observável |
|---|---|---|
| Pessoa com vários projetos | Quero reduzir a lateral sem perder o histórico. | R01 preserva cadastros e remove grupos vazios. |
| Responsável pelo computador | Quero distinguir cache de backups antes de liberar espaço. | R02 e R12 separam a limpeza automática da revisão individual. |
| Pessoa acompanhando uma execução | Quero ver o que ainda merece atenção. | R03 e R04 distinguem ramos ativos, decisões e histórico. |
| Responsável pela documentação | Quero reunir perguntas e manter o controle de decisões. | R06 e R07 preservam aprovações e recusam revisões antigas. |
| Manutenção | Quero saber que versão foi testada e para onde segue. | R10, R16 e R17 conferem revisão, alvo e autorização. |
| Pessoa criando uma função | Quero usar os documentos existentes para uma tarefa específica. | R05 revalida o conteúdo e limita a autorização à tarefa. |
| Pessoa que acompanha uma sessão | Quero receber avisos sem delegar decisões ao observador. | R29 informa a pergunta ou resultado e mantém a decisão na janela. |
| Pessoa com um repositório existente | Quero vinculá-lo ou cloná-lo. | R30 separa essas operações do envio de R10 e R23. |
