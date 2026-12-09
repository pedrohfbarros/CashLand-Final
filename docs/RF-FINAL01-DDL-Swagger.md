# RF-FINAL01 — DDL e Swagger

- `database/ddl/RF-FINAL01-Agenda-financeira.sql`: DDL consolidado para instalação nova, após usuarios e categorias. Não executar no ambiente atual. Não aplicar novamente a migração incremental de intervalo após instalação pelo DDL consolidado.
- `docs/api/swagger.json`: 64 operações originais preservadas e 5 novas; servidor relativo `/`. PATCH conforme seção 4.3 do guia, autenticação CookieAuth real (não Bearer). Exemplos fictícios.
- Antes de substituir swagger.json, faça backup fora do repositório se houver mudanças próprias além do servidor.
- Validação local feita: JSON, referências locais, IDs de operação únicos, preservação das rotas anteriores. Não foi realizado teste de execução do DDL consolidado em banco novo nem validação completa no Swagger Editor.
