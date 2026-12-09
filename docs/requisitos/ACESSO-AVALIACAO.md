# Acesso para avaliação — CashLand

**Aluno:** Pedro Henrique Ferreira Barros. Entrega individual, sobre a base coletiva CashLand (créditos no README).

## Aplicação

- https://cashland-final.onrender.com/
- RF-FINAL01: https://cashland-final.onrender.com/tela-principal/agenda
- RF-FINAL02: https://cashland-final.onrender.com/tela-principal/patrimonio
- Swagger: https://cashland-final.onrender.com/api-docs
- Repositório: https://github.com/pedrohfbarros/CashLand-Final (visibilidade deve ser conferida antes da entrega).

O plano gratuito do Render pode levar 50 segundos ou mais para responder após inatividade. A aplicação exige login; encaminhar a conta de demonstração e sua senha ao professor por canal privado.

## Banco de dados — acesso restrito

- Painel do projeto: https://supabase.com/dashboard/project/llgyvjpsizsfhnvowvvp
- PostgreSQL direto: `db.llgyvjpsizsfhnvowvvp.supabase.co`
- Porta: `5432`; database: `postgres`; usuário: `professor_leitura`.
- Schema: `avaliacao_academica`; SSL: `verify-full`, CA oficial `prod-ca-2021.crt` (obter pelo painel Supabase ou pelo [certificado oficial](https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt)).
- Senha: fornecida privadamente, nunca no GitHub ou neste documento.
- Conexão direta exige conectividade IPv6. O Session Pooler rejeitou a autenticação durante o teste. A modalidade de acesso por PostgreSQL é alternativa ao papel de leitura no painel; aceitação pelo professor não confirmada.

Consultas:

```sql
SELECT current_user;
SELECT * FROM avaliacao_academica.agenda_financeira;
SELECT * FROM avaliacao_academica.patrimonio_pessoal;
```

Em 09/12/2026 a conexão direta a partir do computador do aluno, com validação de certificado, retornou o usuário `professor_leitura`, 3 compromissos e 1 bem. As verificações de privilégios de tabela confirmaram SELECT nas duas views e ausência de escrita nelas; acesso à tabela de usuários bloqueado. Não é uma garantia de auditoria exaustiva de todos os objetos ou de conexão pela rede do professor.

## Validação e limitações

- Deploy confirmado no Render: commit `58cb44c`, branch `main`.
- Regressão local: 222 testes aprovados, 0 falhas. Suíte E2E original com Supabase separado não executada.
- CRUD dos dois requisitos testado localmente; consulta de ambos, cadastro da Agenda e edição do Patrimônio comprovados online. CRUD completo em janela anônima online não foi integralmente evidenciado.
- Autenticação existente: CookieAuth com JWT HttpOnly, divergente do BearerAuth solicitado pelo guia. Aceitação pendente.
- Envio de e-mails (Brevo), restauração do DDL em banco limpo e demais testes complementares não validados integralmente. Ineditismo e Kanban ainda requerem confirmação acadêmica.
- Segredos JWT e de códigos substituídos conforme confirmação do aluno; não publicar backups privados, senhas, chaves ou dados pessoais não autorizados. Publicidade do código coletivo depende de autorização aplicável.
