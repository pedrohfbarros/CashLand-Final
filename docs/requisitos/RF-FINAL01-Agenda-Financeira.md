# RF-FINAL01: Gerenciar Agenda Financeira

> Atualização de fechamento — 09/12/2026. Aplicação publicada no Render e consulta e gravação online comprovadas. Guia LAB III v16.3 (15/10/2026). Pendências acadêmicas e testes complementares explicitados abaixo.

## 1. Identificação

- **ID:** RF-FINAL01
- **Título:** Gerenciar Agenda Financeira
- **Projeto:** CashLand — Avaliação Final
- **Prioridade proposta:** Alta
- **Complexidade proposta:** 8 story points (estimativa a confirmar no Kanban)
- **Responsável pela entrega final:** Pedro Henrique Ferreira Barros. A base do sistema é trabalho coletivo do grupo CashLand; preservar os créditos no README.
- **Ineditismo:** não há documento específico da Agenda entre RF-002 e RF-009 no ZIP original examinado, mas o README já menciona agenda no escopo e havia uma tabela preparada. Confirmar no cronograma/Kanban e histórico de entregas que o requisito completo nunca foi entregue. Entrega individual identificada pelo nome completo do aluno; nomenclatura do ZIP sujeita à orientação da atividade.

### a) URL da aplicação (Deploy Online)
- **URL pública:** https://cashland-final.onrender.com/tela-principal/agenda
- **Plataforma:** Render, serviço independente no plano gratuito; o primeiro acesso após inatividade pode demorar.
- **Roteiro:** acessar o login na mesma origem e usar conta exclusiva de demonstração; encaminhar credenciais de teste ao professor por meio autorizado, sem comitar senhas.
- **Ambiente de validação local (não atende ao deploy final):** `http://localhost:3000/tela-principal/agenda`.

### b) Link do banco de dados online
- **BD:** PostgreSQL (Supabase), projeto cashland-final.
- **Link:** https://supabase.com/dashboard/project/llgyvjpsizsfhnvowvvp (conferir referência no painel).
- **Tabela principal:** `public.agenda_financeira`.
- **Acesso de leitura do professor:** perfil PostgreSQL `professor_leitura`, sem acesso à tabela de usuários e sem permissões de escrita nas views avaliadas. A conexão direta externa com certificado SSL validado foi aprovada em 09/12/2026, retornando 3 compromissos e 1 bem de demonstração. O Session Pooler rejeitou a autenticação; utilizar a conexão direta (requer conectividade IPv6). A senha será entregue privadamente; a aceitação dessa modalidade pelo professor e o acesso pela rede dele não foram confirmados. Consultar [instruções de acesso](ACESSO-AVALIACAO.md).

### c) Link do GitHub
- **Repositório:** https://github.com/pedrohfbarros/CashLand-Final
- **Branch principal:** `main`; desenvolvimento em `feature/rf-final01-agenda-financeira`.
- **Visibilidade:** repositório privado até conclusão da auditoria. Requisito integrado à main (merge `7b75ab2`); publicação do GitHub pendente.

## 2. Descrição e atores

A Agenda Financeira permite planejar compromissos futuros ou passados, reunindo pagamentos, recebimentos e outros eventos em uma lista pessoal. O usuário registra título, tipo, vencimento, valor estimado, prioridade, situação e, opcionalmente, categoria e descrição.

A tela reúne filtros por tipo, prioridade, situação e intervalo de vencimento, com paginação. Os indicadores refletem apenas os registros da página exibida: pendentes não vencidos, vencidos, concluídos e valores de pagamentos em aberto (inclusive vencidos). A situação Vencido é calculada pela aplicação no fuso America/Sao_Paulo e não constitui um status persistido.

O recurso permite consultar, editar e excluir compromissos, mediante confirmação na interface para exclusão. É independente das transações e não altera saldo, contas ou lançamentos financeiros automaticamente. Os dados são persistidos no Supabase, com controle de propriedade pelo identificador da sessão.

### Benefícios para o negócio
- Centralizar obrigações e recebimentos previstos.
- Identificar compromissos em atraso e prioridades.
- Apoiar organização financeira sem confundir previsões com transações realizadas.
- Preservar privacidade dos registros pessoais.

### Atores e permissões
| Ator | Papel | C | R | U | D |
|---|---|---|---|---|---|
| Usuário autenticado (perfil Comum testado) | Gerenciar compromissos próprios | Sim | Sim | Sim | Sim |
| Outro usuário autenticado | Gerenciar somente os próprios; não acessar dados alheios | Próprios | Próprios | Próprios | Próprios |
| Visitante sem sessão | Sem acesso aos dados da API | Não | Não | Não | Não |

Não há CRUD administrativo específico de Agenda. O middleware valida a sessão e o controller restringe registros ao proprietário; o perfil Admin não foi testado neste requisito.

### Validações necessárias
| Campo | Validação da API |
|---|---|
| titulo | Obrigatório no POST, 1 a 100 caracteres após trim |
| tipo | Obrigatório: Pagamento, Recebimento, Outro |
| data_vencimento | Obrigatória; AAAA-MM-DD, data real, 2000-01-01 a 2100-12-31 |
| valor_estimado | Número de 0 a 999999,99, até duas casas decimais; padrão zero |
| prioridade | Baixa, Media, Alta; padrão Media |
| status | Pendente ou Concluido; padrão Pendente |
| descricao | Opcional, até 1000 caracteres; vazio ou nulo permitido |
| id_categoria | Opcional, inteiro positivo ou nulo; categoria do usuário |
| id_agenda | Inteiro positivo no path |
| PATCH | Pelo menos um campo permitido; campos desconhecidos rejeitados |
| Filtros | Datas válidas, início não posterior ao fim; página 1–100000, limite 1–100, padrão API 50 |

## 3. Casos de uso e requisitos não funcionais

### UC01 — Cadastrar compromisso (fluxo principal)
**Pré-condições:** usuário autenticado, aplicação e banco disponíveis. Categoria própria disponível se desejada.

1. Usuário entra no CashLand.
2. Seleciona Agenda Financeira na navegação.
3. Sistema consulta os compromissos do proprietário e exibe a lista.
4. Usuário clica em Novo compromisso.
5. Sistema consulta as categorias e abre o formulário.
6. Usuário informa título, tipo e data de vencimento.
7. Usuário informa valor, prioridade, situação e campos opcionais conforme necessário.
8. Usuário clica em Salvar; navegador verifica as restrições do formulário.
9. API autentica a sessão, valida os dados e, se fornecida, verifica a propriedade da categoria.
10. Backend grava o registro com o ID do usuário da sessão e retorna 201.
11. Interface fecha o formulário, mostra sucesso e recarrega a lista e indicadores.

**Pós-condições:** compromisso persistido com identificador, proprietário, data de criação e atualização; saldo financeiro não modificado.

### UC02 — Consultar e filtrar
Com sessão válida, a tela carrega os registros próprios ordenados por vencimento e ID. O usuário pode combinar filtros, pesquisar, limpar e navegar entre páginas de 10 itens. A edição consulta o detalhe por ID para preencher os campos. Lista vazia é uma resposta 200 sem registros.

### UC03 — Editar e concluir
Usuário seleciona Editar, consulta o registro, altera os campos e salva. Backend valida, restringe atualização ao proprietário e retorna 200. Interface atualiza lista e indicadores. A trigger atualiza o timestamp. Concluir o compromisso não cria transação.

### UC04 — Excluir
Usuário seleciona Excluir; o diálogo apresenta o compromisso. Cancelar fecha sem alteração. Confirmar envia DELETE; backend restringe por proprietário e ID, exclui e retorna 204. Interface atualiza a lista. Consulta posterior retorna 404.

### Fluxos alternativos
- FA01 — Campo obrigatório ausente, valor negativo ou data inválida: impedir envio quando possível; API retorna 400 e não grava.
- FA02 — Registro inexistente ou de outro usuário: API retorna 404, sem revelar o registro nem efetuar escrita.
- FA03 — Sessão ausente/inválida: API retorna 401; interface redireciona ao login ao receber 401.
- FA04 — Categoria inexistente ou de outro usuário: API retorna 404; não grava vínculo.
- FA05 — Período invertido: interface mostra erro; API também valida intervalo.
- FA06 — Falha de persistência ou rede: apresentar erro; não confirmar sucesso; permitir nova tentativa.
- FA07 — Cancelamento de exclusão: nenhuma requisição DELETE deve ser enviada.

### Regras de negócio
- RN01: acesso aos dados exige sessão autenticada.
- RN02: o ID do proprietário provém da sessão; todas as operações são restritas ao usuário.
- RN03: título, tipo e data de vencimento obrigatórios.
- RN04: valor estimado não negativo, limitado pela API a R$ 999.999,99.
- RN05: prioridade Baixa, Média ou Alta.
- RN06: estado persistido Pendente ou Concluído; vencido calculado se pendente e anterior ao dia corrente em São Paulo.
- RN07: exclusão exige confirmação na interface.
- RN08: categoria opcional deve pertencer ao usuário; exclusão de categoria desvincula o compromisso (FK SET NULL).
- RN09: compromissos não alteram automaticamente saldo ou transações.
- RN10: pesquisa por período, tipo, prioridade e situação; indicadores limitados à página.
- RN11: vencimento entre 01/01/2000 e 31/12/2100, inclusive; compromissos passados válidos são aceitos.
- RN12: data de criação preservada na edição; data de atualização mantida pela trigger.

### Requisitos não funcionais
| ID | Critério | Situação |
|---|---|---|
| RNF01 | Layout responsivo em 320, 768 e 1024+ px | Desktop e visual 400×904 observados; demais resoluções e operações mobile pendentes |
| RNF02 | Controle de acesso em todas as operações, inclusive manipulação de IDs | Cenários manuais de IDOR e sessão ausente aprovados |
| RNF03 | Mensagens claras em português, estados vazio, carregando, preenchido, erro e sucesso | Implementados no JS; vazio, preenchido e sucesso observados; erro/carregando a evidenciar visualmente |
| RNF04 | Persistência online e integridade referencial | CRUD com Supabase real aprovado; recriação do DDL pendente |
| RNF05 | API documentada em OpenAPI 3.0 e código versionado | JSON e UI locais e online validados; merge concluído; Swagger Editor externo pendente |

## 4. Protótipo funcional

**Execução:** `npm ci`, configurar `.env` local conforme `.env.example`, preparar banco Supabase conforme DDLs e executar `npm start`. Não distribuir o `.env`. Para a entrega, usar a URL pública do Tópico 1.

| Operação | Método | Endpoint | Respostas principais |
|---|---|---|---|
| Create | POST | /api/agenda | 201, 400, 401 |
| Read | GET | /api/agenda | 200, 400, 401 |
| Read detalhe | GET | /api/agenda/{id_agenda} | 200, 400, 401, 404 |
| Update | PATCH | /api/agenda/{id_agenda} | 200, 400, 401, 404 |
| Delete | DELETE | /api/agenda/{id_agenda} | 204, 401, 404 |

**Swagger obrigatório:** [docs/api/swagger.json](../api/swagger.json). UI online: https://cashland-final.onrender.com/api-docs. UI local `/api-docs`. O contrato usa CookieAuth, pois o backend recebe JWT exclusivamente no cookie `token`. PATCH parcial é permitido pelo guia. Exemplos e demais respostas no JSON. O guia pede BearerAuth; declarar Bearer inexistente seria incorreto. Confirmar aceitação do CookieAuth com o professor ou implementar e testar suporte real antes de declarar Bearer.

### Estrutura de artefatos
- `docs/requisitos/RF-FINAL01-Agenda-Financeira.md` — este documento.
- `docs/api/swagger.json` — contrato OpenAPI compartilhado.
- `src/rf-final01/{index.html,app.js,style.css}` — interface.
- `src/controllers/agendaController.js`, `src/routes/agendaRoutes.js`, `src/validacoes/agenda.js` — backend.
- `database/rf-final01-agenda-financeira-ddl.sql` — cópia de referência do DDL consolidado; equivalente ao arquivo de `database/ddl/`, executar apenas um em ambiente novo após usuários/categorias.
- `tests/agenda-datas.test.js` — 11 testes de datas e intervalo.

### Evidências e resultados em 08/12/2026
As evidências locais registram os testes com Supabase online. A evidência adicional de publicação registra a execução real no Render.

| Teste | Resultado observado | Evidência |
|---|---|---|
| CT01 — POST válido | 201; ID 1 | [Cadastro API](evidencias/RF-FINAL01/api-cadastro.webp) |
| CT02 — GET e PATCH | 200; valor alterado de 180 para 200 | [Consulta/edição API](evidencias/RF-FINAL01/api-consulta-edicao.webp) |
| CT03 — DELETE e consulta posterior | 204 e 404; banco sem ID 1 | [API](evidencias/RF-FINAL01/api-exclusao-negativo.webp), [Supabase](evidencias/RF-FINAL01/banco-exclusao.webp) |
| CT04 — Valor negativo | 400 | [API](evidencias/RF-FINAL01/api-exclusao-negativo.webp) |
| CT05 — Cadastro pela tela | Três registros; pagamentos em aberto R$ 300 | [Interface](evidencias/RF-FINAL01/interface-cadastro.webp) |
| CT06 — Edição, filtros e exclusão na tela | Execução confirmada pelo aluno; dois registros restantes, pagamentos R$ 180 | [Interface final](evidencias/RF-FINAL01/interface-final.webp) |
| CT07 — Mobile | Adaptação visual 400×904 | [Mobile](evidencias/RF-FINAL01/mobile.webp) |
| CT08 — IDOR | GET/PATCH/DELETE de outro usuário: 404; proprietário: 200 | [Bloqueio](evidencias/RF-FINAL01/idor.webp), [Proprietário](evidencias/RF-FINAL01/proprietario.webp) |
| CT09 — Validação de datas | 11 testes aprovados, incluindo limites e datas inexistentes | [Resumo da regressão](evidencias/RF-FINAL01/regressao.md) |
| CT10 — Swagger | JSON válido; seção nova carregada (DELETE cortado no print) | [Swagger](evidencias/RF-FINAL01/swagger.webp) |

![Agenda Financeira — após edição e exclusão](evidencias/RF-FINAL01/interface-final.webp)

**Regressão após Swagger:** 193 aprovados, zero falhas, duração aproximada 4,91 s. O log anuncia que a suíte IDOR E2E original exige banco separado e não foi executada, apesar de o contador resumido indicar zero skipped. Não confundir essa duração com desempenho da aplicação.

**Pendências de qualidade antes da entrega:** validar cadastro de data fora do intervalo pela interface, todos os controles em mobile e 320/768/1024+, paginação com 11+ registros, recarregar e comprovar persistência, captura dos estados de erro/carregando e bordas verde/vermelha dos campos (não há regra específica no CSS do requisito). Executar Swagger Editor e teste ponta a ponta no deploy. O retorno 404 de metas foi confirmado como lista vazia (Nenhuma meta encontrada); a função calcular_vencimento da base original ainda requer revisão.


### Evidência complementar — ambiente publicado (09/12/2026)

- URL: https://cashland-final.onrender.com/tela-principal/agenda.
- Deploy inicial do commit `277df8b`: build aprovado, Node.js 24.14.0, conexão com Supabase confirmada nos logs.
- Cadastro de Pagamento de Internet de R$ 120,00 confirmado pela mensagem de sucesso; três compromissos pendentes e R$ 300,00 em pagamentos em aberto na página.
- Swagger online: https://cashland-final.onrender.com/api-docs; carregamento das seções dos dois requisitos observado.
- A imagem comprova a operação e atualização da tela, não todo o CRUD online nem recarregamento posterior.

![Validação online do RF-FINAL01](evidencias/RF-FINAL01/render-validacao.webp)

**Regressão mais recente:** [222 aprovações e zero falhas](evidencias/regressao-final-222.md), incluindo teste da correção administrativa de exposição de dados, em ambiente local simulado. E2E original com banco separado não executado.

## 5. Arquitetura e decisões

### Diagrama de arquitetura

```mermaid
flowchart LR
 U[Usuário autenticado] --> F[HTML CSS JavaScript]
 F -->|HTTP JSON + cookie JWT| R[Express /api/agenda]
 R --> M[Auditoria / rate limit / autenticação / Joi]
 M --> C[agendaController]
 C -->|Supabase SDK no servidor| D[(PostgreSQL Supabase)]
 D --> C --> F
 S[Swagger UI /api-docs] --> R
```

### Modelo lógico

```mermaid
erDiagram
 USUARIOS ||--o{ AGENDA_FINANCEIRA : possui
 CATEGORIAS o|--o{ AGENDA_FINANCEIRA : classifica
 AGENDA_FINANCEIRA {
  int id_agenda PK
  int id_usuario FK
  int id_categoria FK
  varchar titulo
  text descricao
  numeric valor_estimado
  date data_vencimento
  varchar tipo
  varchar prioridade
  varchar status
  timestamptz data_criacao
  timestamptz data_atualizacao
 }
```

A tabela possui 12 colunas, 8 restrições (PK, FKs e CHECKs), 5 índices contando o índice da PK e uma trigger de atualização. A coluna título aceita 120 caracteres no banco, mas a API limita a 100. O valor usa NUMERIC(12,2), com limite mais restritivo na API. A RLS permanece habilitada; service_role a contorna, por isso a validação de propriedade no backend é indispensável. O DDL consolidado foi elaborado a partir de metadados do banco existente e ainda deve ser executado em ambiente novo para comprovar instalação.

### Padrão de design
Arquitetura em camadas, com separação de responsabilidades semelhante ao MVC: HTML/CSS/JS apresenta a interface, rotas Express recebem requisições, middleware autentica e valida, controller aplica regras e utiliza Supabase como acesso à persistência. Escolhida por compatibilidade com o projeto original e menor acoplamento entre interface e dados.

### ADRs
| ID | Decisão | Justificativa e consequência |
|---|---|---|
| ADR01 | Reutilizar Node.js e Express | Integração com rotas e autenticação existentes; evita uma segunda API, exige regressão da base |
| ADR02 | PostgreSQL no Supabase | Persistência online e integridade com FKs, CHECKs e índices; depende de conexão e permissões corretas |
| ADR03 | Frontend HTML/CSS/JS com menu compartilhado | Preserva identidade e reduz dependências; testes responsivos e de integração continuam necessários |
| ADR04 | Autenticação JWT por cookie e escopo do proprietário no controller | Compatível com login existente; service_role restrito ao servidor, isolamento deve ser testado em toda operação |
| ADR05 | Status Vencido derivado e fuso São Paulo | Evita jobs de atualização de status; filtros e indicadores devem usar a mesma definição |
| ADR06 | PATCH parcial e OpenAPI 3.0 | Mantém contrato REST consistente com implementação; documentação deve acompanhar mudanças |
| ADR07 | Agenda independente das transações | Evita lançar previsões como movimentações efetivas; conclusão não altera saldo |
| ADR08 | Paginação no backend e indicadores por página | Limita retorno e evita calcular totais globais a partir de subconjunto; rótulos explicam escopo |

### Fluxo de dados
O navegador envia JSON ao endpoint local na mesma origem. O Express aplica auditoria, limite de requisições, autenticação e validação Joi. O controller obtém o ID do usuário da sessão, valida categoria quando informada e consulta/grava no Supabase. O banco aplica restrições e trigger; o backend retorna HTTP/JSON e o frontend atualiza a interface. Em erro, retorna mensagem controlada.

## 6. Segurança OWASP

### Controle 1 — Controle de acesso quebrado (IDOR/BOLA)
**Risco:** consultar ou modificar compromisso alheio conhecendo seu identificador.

**Implementação:** proprietário obtido da sessão; consultas, alterações e exclusões condicionadas ao proprietário e ID. Categoria também verificada por propriedade. Registros não autorizados retornam 404.

**Teste:** duas contas fictícias, janelas separadas. Segundo usuário sem registros visíveis; GET, PATCH e DELETE do ID 2 retornaram 404. Proprietário consultou ID 2 com HTTP 200, título e valor preservados. Evidências CT08. Teste do vínculo de categoria de outro usuário ainda pendente.

### Controle 2 — Falhas de autenticação
**Risco:** acesso sem sessão válida ou por token inválido.

**Implementação:** middleware valida JWT do cookie HttpOnly de sessão; senhas protegidas por bcrypt na base existente. Reutilização do login do CashLand, sem chave secreta no navegador.

**Teste:** API sem sessão retornou Não autenticado; sessão válida retornou listagem 200. A suíte de regressão inclui sessão inválida e login com banco simulado. Não se afirma teste de hashes iguais/diferentes, pois não foi executado.

### Controle 3 — Validação de entrada e integridade
**Risco:** entrada fora do domínio, campos inesperados e dados inconsistentes.

**Implementação:** Joi valida tipos, limites, datas e campos aceitos; CHECKs e FKs reforçam a integridade. A API utiliza operações estruturadas do SDK em vez de concatenar SQL com entradas do usuário.

**Teste:** POST com valor negativo retornou 400; 11 testes automatizados de datas passaram. Não foi executado teste específico de SQL injection; não atribuir aprovação desse ataque.

### Controle 4 — Exposição de credenciais e configuração insegura
**Risco:** publicação de chaves, senhas ou dados de teste do grupo original no Git.

**Implementação:** variáveis em .env local, chave service_role apenas no servidor, .env e seeds originais excluídos do Git. Repositório privado até revisão final. Configurar segredos do Render fora do código.

**Teste:** git check-ignore identificou .env e database/seeds/; git ls-files não retornou esses arquivos após remoção do índice. Revisão de histórico e varredura abrangente de segredos ainda pendentes antes de tornar o repositório público.

### Controle 5 — Injeção de conteúdo no navegador (XSS)
**Risco:** conteúdo de título/descrição interpretado como HTML ou JavaScript.

**Implementação:** interface usa textContent e criação de elementos DOM para os dados dos compromissos, em vez de concatenar HTML com valores do usuário.

**Teste:** pendente — inserir texto de teste inofensivo com marcação HTML e verificar que aparece literalmente sem execução. Não contabilizado como controle testado até nova evidência.

---

## Checklist de fechamento (não considerar concluído até validar)
- [ ] Confirmar ineditismo e atualizar cronograma/Kanban, prioridade e story points.
- [x] Identificar aluno e preservar autoria/créditos no README. Nome do ZIP sujeito à orientação da atividade.
- [ ] Testar pendências da interface e segurança apontadas acima.
- [ ] Validar Swagger no Editor e confirmar divergência CookieAuth/BearerAuth com professor.
- [ ] Validar DDL em ambiente separado, sem executar no banco atual.
- [ ] Concluir revisão de segredos e informações pessoais; disponibilizar repositório público. Merge já realizado.
- [x] Render publicado e URLs confirmadas; perfil de leitura criado e conexão direta validada.
- [ ] Entregar credenciais ao professor por canal privado e confirmar aceitação da modalidade.
- [ ] Completar roteiro CRUD em janela anônima na URL pública; consulta e cadastro online confirmados; Tópicos 1 e 4 atualizados.
- [ ] Consolidar com RF-FINAL02 e gerar o ZIP de entrega individual conforme a nomenclatura aceita na atividade.
