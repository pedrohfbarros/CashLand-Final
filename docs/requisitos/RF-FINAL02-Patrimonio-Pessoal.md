# RF-FINAL02: Gerenciar Patrimônio Pessoal

> Atualização de fechamento — 09/12/2026. Aplicação publicada no Render e consulta e gravação online comprovadas. Guia LAB III v16.3 (15/10/2026). Pendências acadêmicas e testes complementares explicitados abaixo.

## 1. Identificação

- **ID:** RF-FINAL02
- **Título:** Gerenciar Patrimônio Pessoal
- **Projeto:** CashLand — Avaliação Final
- **Prioridade proposta:** Alta
- **Complexidade proposta:** 8 story points (confirmar no Kanban).
- **Responsável pela entrega:** Pedro Henrique Ferreira Barros. A base CashLand é trabalho coletivo; preservar a autoria original.
- **Ineditismo:** a consulta inicial das tabelas e a revisão do código original não identificaram módulo de patrimônio. Confirmar com Kanban e histórico das entregas; entrega individual identificada pelo nome completo do aluno; nomenclatura do ZIP sujeita à orientação da atividade.

### a) URL da aplicação (Deploy Online)
- **URL pública:** https://cashland-final.onrender.com/tela-principal/patrimonio
- **Plataforma:** Render, serviço independente no plano gratuito; o primeiro acesso após inatividade pode demorar.
- **Acesso:** login com conta exclusiva de demonstração; fornecer credenciais ao professor por canal autorizado, sem comitar senhas.
- **Ambiente local (não atende ao requisito de publicação):** `http://localhost:3000/tela-principal/patrimonio`.

### b) Link do banco de dados online
- **BD:** PostgreSQL no Supabase, projeto cashland-final.
- **Link:** https://supabase.com/dashboard/project/llgyvjpsizsfhnvowvvp (conferir no painel).
- **Tabela:** `public.patrimonio_pessoal`; função `public.resumo_patrimonio_pessoal(integer)`.
- **Acesso de leitura do professor:** perfil PostgreSQL `professor_leitura`, sem acesso à tabela de usuários e sem permissões de escrita nas views avaliadas. A conexão direta externa com certificado SSL validado foi aprovada em 09/12/2026, retornando 3 compromissos e 1 bem de demonstração. O Session Pooler rejeitou a autenticação; utilizar a conexão direta (requer conectividade IPv6). A senha será entregue privadamente; a aceitação dessa modalidade pelo professor e o acesso pela rede dele não foram confirmados. Consultar [instruções de acesso](ACESSO-AVALIACAO.md).

### c) Link do GitHub
- **Repositório:** https://github.com/pedrohfbarros/CashLand-Final
- **Branch principal:** `main`; desenvolvimento em `feature/rf-final02-patrimonio-pessoal`.
- **Visibilidade:** repositório privado até conclusão da auditoria. Requisito integrado à main (merge `277df8b`); publicação do GitHub pendente.

## 2. Descrição e atores

O Patrimônio Pessoal permite registrar bens com nome, tipo, data de aquisição, valores de aquisição e atual, além de descrição opcional. O usuário mantém manualmente os valores; não existe cotação automática nem cálculo de patrimônio líquido descontando dívidas.

A tela apresenta quatro indicadores globais: patrimônio atual, valor total de aquisição, variação monetária e percentual, e quantidade de bens. A listagem apresenta valores individuais, filtros por nome e tipo e paginação de dez registros. Os indicadores globais não dependem dos filtros e das páginas.

O usuário pode cadastrar, consultar, editar e excluir seus próprios bens. Os registros são persistidos no Supabase e não geram transações nem alteram automaticamente o saldo financeiro. O acesso à API depende da sessão autenticada; a identidade do proprietário é determinada pelo servidor.

### Benefícios para o negócio
- Centralizar bens e respectivos valores em um único módulo.
- Acompanhar valorização e desvalorização nominal dos bens.
- Facilitar a consulta e a organização das informações patrimoniais.
- Separar o inventário patrimonial dos lançamentos financeiros.

### Atores e permissões

| Ator | Create | Read | Update | Delete | Escopo |
|---|---|---|---|---|---|
| Usuário autenticado | Sim | Sim | Sim | Sim | Somente seus próprios bens |
| Visitante sem sessão | Não | Não | Não | Não | API responde 401 |
| Outro usuário autenticado | Não em nome de terceiro | Não sobre bem de terceiro | Não sobre bem de terceiro | Não sobre bem de terceiro | Pode gerenciar seus próprios bens |

Não há interface administrativa específica para bens de terceiros. O service_role é uma credencial técnica do servidor, não um ator humano.

### Validações necessárias

| Campo | Validação |
|---|---|
| Nome | Obrigatório, após trim de 1 a 100 caracteres |
| Tipo | Obrigatório: Imovel, Veiculo, Investimento, Equipamento ou Outros |
| Descrição | Opcional, até 1000 caracteres; aceita nulo ou vazio |
| Data de aquisição | Obrigatória, data real YYYY-MM-DD, entre 1900-01-01 e hoje em America/Sao_Paulo |
| Valor de aquisição e atual | Obrigatórios, números de 0 a 9.999.999.999,99, até duas casas decimais |
| ID | Inteiro positivo até 2147483647 |
| Pesquisa | Texto de até 100 caracteres; filtro de tipo restrito às opções válidas |
| Paginação | Página 1 a 100000; limite 1 a 100; padrão API 50 e interface 10 |
| Proprietário | Derivado do JWT da sessão; id_usuario enviado pelo cliente é rejeitado |

## 3. Casos de uso e requisitos não funcionais

### UC01 — Cadastrar bem (fluxo principal)
**Pré-condições:** sessão válida, usuário com acesso à tela, API e banco disponíveis.

1. O usuário acessa Patrimônio Pessoal pelo menu.
2. A interface verifica a sessão e consulta a listagem e o resumo.
3. O usuário seleciona Novo bem.
4. O formulário vazio é aberto com os campos obrigatórios identificados.
5. O usuário preenche nome, tipo, data, valores e, opcionalmente, descrição.
6. O usuário seleciona Salvar.
7. A interface verifica as restrições do formulário e envia POST com JSON.
8. O backend autentica, aplica rate limit, valida o payload e obtém o proprietário da sessão.
9. O Supabase insere o registro, aplicando restrições e trigger.
10. A API retorna HTTP 201 com o bem e seus cálculos.
11. A interface fecha o formulário, informa sucesso e atualiza listagem e resumo.

**Pós-condições:** bem persistido para o proprietário, timestamps registrados, indicadores atualizados; saldo financeiro não alterado.

### UC02 — Consultar e filtrar bens
**Pré-condição:** sessão válida. A tela carrega GET da lista e resumo; o usuário pesquisa por nome ou tipo; o servidor aplica os filtros e paginação somente aos registros do usuário. Ao abrir Editar, a interface solicita o detalhe por ID. Limpar restaura a listagem. Anterior/Próxima navegam entre páginas quando disponíveis. **Pós-condição:** nenhum dado alterado; indicadores globais permanecem independentes dos filtros.

### UC03 — Editar bem
**Pré-condições:** bem próprio e sessão válida. O usuário clica em Editar na linha desejada, o sistema consulta o ID e preenche o formulário, o usuário altera os campos e salva. A API PATCH valida o payload, aplica os filtros de proprietário e ID no UPDATE e retorna 200; a interface atualiza lista e resumo. **Pós-condição:** registro correto alterado, data_atualizacao renovada e indicadores recalculados.

### UC04 — Excluir bem
**Pré-condições:** bem próprio e sessão válida. O usuário seleciona Excluir, verifica o nome na confirmação e confirma. O backend DELETE restringe a escrita ao ID e proprietário, retorna 204 sem corpo, e a tela informa sucesso e recarrega os dados. **Pós-condição:** bem removido e totais recalculados.

### Fluxos alternativos

| Fluxo | Comportamento esperado |
|---|---|
| FA01 — Campo obrigatório vazio | Formulário bloqueia envio; requisição inválida direta retorna 400 |
| FA02 — Valor negativo, fora do limite ou com precisão inválida | Rejeição; nenhuma gravação |
| FA03 — Data futura ou inexistente | Rejeição pela validação; trigger também bloqueia data futura |
| FA04 — Sessão ausente/expirada | API retorna 401; frontend redireciona ao login nas chamadas protegidas |
| FA05 — Bem inexistente ou de outro usuário | GET/PATCH/DELETE retornam 404, sem expor dados do proprietário |
| FA06 — Cancelar edição/exclusão | Fecha modal, não envia alteração ou DELETE |
| FA07 — Busca sem correspondência | Lista vazia e mensagem de nenhum bem; totais globais não mudam |
| FA08 — Falha de banco/rede | Mensagem controlada; API retorna 500 para falha não classificada, 409 para conflito de integridade; interface trata exceções |
| FA09 — Aquisição zero | Variação monetária calculada normalmente; percentual null / Não aplicável |

### Regras de negócio
- **RN01:** somente sessão válida acessa as operações patrimoniais.
- **RN02:** leitura e escrita limitadas ao proprietário autenticado.
- **RN03:** nome, tipo, data, valor de aquisição e valor atual obrigatórios no cadastro.
- **RN04:** valores não negativos, com limites e precisão descritos em T2.
- **RN05:** data de aquisição real, não anterior a 01/01/1900 nem posterior ao dia corrente em Brasília.
- **RN06:** variação = valor atual − valor de aquisição; percentual = variação × 100 / aquisição, arredondado a duas casas; aquisição zero implica percentual nulo.
- **RN07:** o resumo usa todos os bens do proprietário, somando valores antes de calcular a variação percentual (não usa média de percentuais individuais).
- **RN08:** exclusão exige confirmação na interface; API restringe a operação por proprietário.
- **RN09:** bens não movimentam contas ou transações.
- **RN10:** dados persistem após recarga e encerramento de sessão; criação e atualização registram timestamps.
- **RN11:** pesquisa combina nome e tipo, ordena por nome e ID e pagina resultados; o resumo é independente.
- **RN12:** edição parcial pela API não aceita campos desconhecidos ou alteração de propriedade.

### Requisitos não funcionais

| RNF | Critério | Estado da validação |
|---|---|---|
| RNF01 — Responsividade | Layout utilizável em 320px, 768px e 1024px+; tabela com rolagem própria | Desktop e 816×904 observados; 320/400/768 e formulário mobile pendentes |
| RNF02 — Segurança | Sessão válida e isolamento de dados em todas as operações | Seis cenários manuais de isolamento aprovados |
| RNF03 — Integridade | Valores e datas consistentes; persistência e timestamps | CSV e testes de API confirmam edição/exclusão e atualização |
| RNF04 — Usabilidade | Mensagens em português, confirmação de exclusão, estados de tela e navegação acessível | Sucesso e preenchimento observados; validação visual de bordas e demais estados a complementar |
| RNF05 — Desempenho | Meta proposta: respostas usuais em até 2 s em condições de teste definidas | Sem medição de latência individual ou teste de carga; duração da suíte não é latência da aplicação |
| RNF06 — Compatibilidade | Chrome, Edge, Firefox e Safari recentes | Chrome local observado; demais navegadores pendentes |

## 4. Protótipo funcional

**URL pública:** https://cashland-final.onrender.com/tela-principal/patrimonio. O CRUD foi testado localmente com Supabase online; consulta e edição confirmadas também no Render. O guia atribui 60% da nota ao tópico e exige aplicação online, banco online e repositório público sem segredos.

### Artefatos
- Interface: `src/rf-final02/index.html`, `app.js`, `style.css`.
- API: `src/controllers/patrimonioController.js`, `src/routes/patrimonioRoutes.js`, `src/validacoes/patrimonio.js`, `src/utils/patrimonio.js`.
- Integração: `src/app.js`, `src/routes/pageRoutes.js`, menu compartilhado.
- DDL: [`../../database/rf-final02-patrimonio-pessoal-ddl.sql`](../../database/rf-final02-patrimonio-pessoal-ddl.sql); depende da tabela public.usuarios da base. Não reexecutar em banco já instalado. Reprodução integral em banco limpo ainda não testada.
- Swagger: [`../api/swagger.json`](../api/swagger.json) e [`api/swagger.json`](api/swagger.json), OpenAPI 3.0.0.
- Testes: `tests/patrimonio-calculos.test.js` e `tests/patrimonio-validacoes.test.js`.

### API REST

| Operação | Método | Endpoint | Respostas |
|---|---|---|---|
| Criar | POST | /api/patrimonio | 201, 400, 401, 409, 429, 500 |
| Listar | GET | /api/patrimonio | 200, 400, 401, 429, 500 |
| Resumo | GET | /api/patrimonio/resumo | 200, 401, 429, 500 |
| Detalhar | GET | /api/patrimonio/{id_patrimonio} | 200, 400, 401, 404, 429, 500 |
| Editar | PATCH | /api/patrimonio/{id_patrimonio} | 200, 400, 401, 404, 409, 429, 500 |
| Excluir | DELETE | /api/patrimonio/{id_patrimonio} | 204, 400, 401, 404, 429, 500 |

Autenticação: CookieAuth (cookie token contendo JWT). A API não suporta BearerAuth; o guia menciona Bearer, então é necessário confirmar aceitação com o professor, sem documentar um método inexistente. PATCH é aceito pelo guia como alternativa a PUT. Exemplos e schemas estão no Swagger. Validação no Swagger Editor externo ainda pendente.

Exemplo POST (dados fictícios usados nos testes):

```json
{"nome":"Apartamento","tipo":"Imovel","descricao":"Imóvel residencial de teste","data_aquisicao":"2024-05-10","valor_aquisicao":250000,"valor_atual":300000}
```

Resposta de resumo observada após editar o apartamento para 320000 e excluir o automóvel:

```json
{"total_bens":1,"valor_aquisicao":250000,"valor_atual":320000,"variacao":70000,"variacao_percentual":28}
```

### Evidências e resultados

| Evidência | Resultado observado |
|---|---|
| [Cadastro/lista/resumo](evidencias/RF-FINAL02/api-cadastro.webp) | Dois POST 201, IDs 1 e 2; GET 200, dois registros |
| [Consulta/edição/resumo](evidencias/RF-FINAL02/api-edicao.webp) | GET e PATCH 200; total atual 395000 e variação 65000 (19,7%) |
| [Filtros, negativo e exclusão](evidencias/RF-FINAL02/api-filtros-exclusao.webp) | Filtros retornam 1 registro cada (objetos recolhidos), valor negativo 400, DELETE 204, GET posterior 404, resumo 320000/250000/70000/28% |
| [Persistência inicial](evidencias/RF-FINAL02/banco-cadastro.csv) / [final](evidencias/RF-FINAL02/banco-edicao-exclusao.csv) | Dois registros e depois somente ID 1; timestamp alterado |
| [IDOR segundo usuário](evidencias/RF-FINAL02/idor.webp) | Lista vazia, resumo zero, GET/PATCH/DELETE de ID alheio 404 |
| [Proprietário](evidencias/RF-FINAL02/proprietario.webp) | GET 200 do proprietário após tentativas indevidas |
| [Interface inicial](evidencias/RF-FINAL02/interface.webp) | Menu ativo, registro preservado com valor 320000, variação +28% |
| [Exclusão e desvalorização](evidencias/RF-FINAL02/interface-exclusao.webp) | Mensagem de sucesso, um bem, valor atual 70000, variação -180000 (-72%); origem da alteração do apartamento precisa de reteste direcionado |
| [Responsividade](evidencias/RF-FINAL02/mobile-816.webp) | 816×904; indicadores e filtros se reorganizam |
| [Swagger](evidencias/RF-FINAL02/swagger.webp) | Seções dos dois requisitos carregadas; DELETE patrimonial cortado no print |
| [Regressão](evidencias/RF-FINAL02/regressao.md) | 221 aprovações, zero falhas, 5,0738281 s; E2E original não executado |

Cadastro, edição, filtros, validações e cancelamento/exclusão pela interface foram relatados como conformes pelo usuário; não há evidência individual de todos os cenários. A interface mostra o valor do apartamento alterado para 70000 em vez do resultado esperado após editar o automóvel. Não concluir que se trata de falha nem de erro humano até reteste com dois bens e IDs distintos. O problema de arquivos estáticos 404 foi corrigido usando caminho absoluto relativo a import.meta.url antes das rotas de páginas; o carregamento completo foi confirmado.

### Roteiro de demonstração (executar também online)
1. Abrir URL pública em janela anônima, autenticar conta de demonstração.
2. Cadastrar um bem fictício, verificar a lista e recarregar a página.
3. Cadastrar um segundo bem e editar somente este, verificando ambos os valores e resumo.
4. Pesquisar por nome e tipo, limpar filtros e conferir que resumo não muda.
5. Tentar salvar valor negativo e data futura; verificar ausência de gravação.
6. Cancelar exclusão e depois confirmar a exclusão de um bem de teste.
7. Conferir persistência após recarga e nova sessão; verificar responsividade e paginação com mais de dez registros.
8. Conferir estrutura do GitHub, DDL, Swagger e evidências; executar operações no ambiente publicado.


### Evidência complementar — ambiente publicado (09/12/2026)

- URL: https://cashland-final.onrender.com/tela-principal/patrimonio.
- Deploy inicial do commit `277df8b`: build aprovado, Node.js 24.14.0, conexão com Supabase confirmada nos logs.
- Edição do Apartamento confirmada pela mensagem de sucesso; aquisição R$ 250.000,00, valor atual R$ 320.000,00 e variação +R$ 70.000,00 (+28%).
- Swagger online: https://cashland-final.onrender.com/api-docs; carregamento das seções dos dois requisitos observado.
- A imagem comprova a operação e atualização da tela, não todo o CRUD online nem recarregamento posterior.

![Validação online do RF-FINAL02](evidencias/RF-FINAL02/render-validacao.webp)

**Regressão mais recente:** [222 aprovações e zero falhas](evidencias/regressao-final-222.md), incluindo teste da correção administrativa de exposição de dados, em ambiente local simulado. E2E original com banco separado não executado.

## 5. Arquitetura e decisões

### Diagrama de componentes

```mermaid
flowchart TD
  U[Usuário autenticado] --> F[Frontend HTML CSS JS]
  F -->|HTTP JSON e cookie JWT| E[Express /api/patrimonio]
  E --> M[Autenticação Rate limit Auditoria Joi]
  M --> C[PatrimonioController]
  C --> S[Cliente Supabase somente no servidor]
  S --> P[(PostgreSQL patrimonio_pessoal)]
  S --> R[RPC resumo_patrimonio_pessoal]
  R --> P
  P --> A[(usuarios)]
```

### Modelo lógico

```mermaid
erDiagram
  usuarios ||--o{ patrimonio_pessoal : possui
  usuarios {
    integer id_usuario PK
  }
  patrimonio_pessoal {
    integer id_patrimonio PK
    integer id_usuario FK
    varchar nome
    varchar tipo
    varchar descricao
    date data_aquisicao
    numeric valor_aquisicao
    numeric valor_atual
    timestamptz data_criacao
    timestamptz data_atualizacao
  }
```

FK com ON DELETE CASCADE; índices compostos (id_usuario,tipo) e (id_usuario,data_aquisicao). Valores NUMERIC(12,2). Trigger valida data futura e atualiza timestamp. RLS habilitada sem políticas de acesso direto para anon/authenticated, permissões explícitas ao service_role. A função SQL é SECURITY INVOKER, search_path vazio, execução restrita ao backend.

### ADRs

| ADR | Decisão e justificativa | Consequência |
|---|---|---|
| ADR01 | Preservar HTML/CSS/JS e menu original para consistência e menor impacto | Interface usa DOM e fetch sem framework adicional |
| ADR02 | Express e arquitetura em camadas de rotas, middlewares, controller e persistência, semelhante a MVC | Reutiliza infraestrutura e separa validação de dados |
| ADR03 | PostgreSQL/Supabase para persistência e constraints | Dependência de banco online e instalação prévia da base |
| ADR04 | Reutilizar JWT por cookie HttpOnly em vez de introduzir outro mecanismo | Compatível com sessão existente; divergência com exemplo Bearer do guia deve ser declarada |
| ADR05 | Isolamento pelo id_usuario da sessão em todas as consultas e escritas | Service_role ignora RLS; backend é fronteira crítica de autorização |
| ADR06 | NUMERIC e cálculo individual em centavos inteiros; soma no SQL para resumo | Evita erros comuns de ponto flutuante e totais limitados à página |
| ADR07 | PATCH para atualização parcial e DELETE 204 | Contrato REST compatível com guia; frontend envia campos do formulário |
| ADR08 | Documentar OpenAPI e DDL versionados, sem credenciais | Reprodução e inspeção; manter duas cópias do Swagger sincronizadas |
| ADR09 | Caminho estático baseado em import.meta.url antes das rotas de páginas | Corrige indisponibilidade de JS/CSS, independente do diretório de execução |

Fluxo: usuário → formulário → fetch → rota → middlewares → controller → cliente Supabase → PostgreSQL → resposta JSON → atualização da interface. Não há acesso direto do navegador à chave privilegiada do banco. O resumo é calculado no servidor de banco por RPC, usando exclusivamente o ID autenticado. O Render hospeda o backend e a interface e se conecta ao Supabase independente; deploy confirmado pelos logs de 09/12/2026.

## 6. Segurança OWASP

### Controle 1 — Controle de acesso / IDOR
**Risco:** acessar ou modificar registro de outro usuário alterando o ID.
**Implementação:** autenticação JWT, filtros de propriedade na listagem, detalhe, UPDATE e DELETE; resumo recebe ID da sessão. A API rejeita id_usuario no payload. Acesso indevido responde 404 sem confirmar existência. RLS e grants restringem o acesso direto; service_role exige autorização na aplicação.
**Teste:** segundo usuário recebe listagem vazia e resumo zero, GET/PATCH/DELETE do ID 1 respondem 404; proprietário recebe 200 e interface mostra valor original 320000 após ataques de teste. Aprovado para os seis cenários manuais. Evidências em T4.

### Controle 2 — Autenticação e gerenciamento de sessão
**Risco:** uso da API sem sessão ou com token inválido.
**Implementação:** middleware autenticar verifica JWT do cookie; login original utiliza hash de senha, sessão HttpOnly e controle de requisições. A API retorna 401 em sessão ausente/inválida e não prossegue ao controller.
**Teste:** requisições patrimoniais sem autenticação retornaram mensagem Não autenticado; após login, listagem e resumo retornaram os dados esperados. Testes gerais de sessão também aprovados na regressão. Não equivale a auditoria completa de cookies em produção.

### Controle 3 — Validação de entradas / injeção
**Risco:** payloads malformados, campos inesperados ou entradas capazes de manipular consultas.
**Implementação:** Joi com allowUnknown false, limites de valores, tipos e datas; constraints no banco; métodos parametrizados do cliente Supabase e escape dos curingas de pesquisa. Não se concatena SQL com dados do cliente na RPC.
**Teste:** 20 testes de validação do RF-FINAL02, incluindo ID do proprietário indevido e valores inválidos, aprovados; PATCH negativo retornou 400 e não alterou valor. Teste específico de SQL injection ainda pendente; não declarar proteção integral comprovada.

### Controle 4 — Prevenção de XSS
**Risco:** dados de bens interpretados como HTML ou JavaScript.
**Implementação:** campos exibidos com textContent, elementos criados pelo DOM, mensagens e nomes tratados como texto; sem inserção de dados patrimoniais do usuário via innerHTML.
**Teste:** revisão de código realizada; teste manual com payload literal e comprovação de não execução pendente.

### Controle 5 — Proteção de segredos e configuração
**Risco:** exposição de chaves Supabase, senhas, JWT e arquivos privados no Git.
**Implementação:** configuração em .env ignorado, credencial privilegiada somente no backend; RLS habilitada; tabela e função com grants restritos. Não publicar arquivos de evidências com segredos.
**Teste:** na branch anterior, git ls-files não retornou .env/seeds e busca por padrões de credenciais não retornou arquivos. RLS do patrimônio confirmado no CSV. Repetir inspeção dos arquivos atuais e histórico antes de publicar o repositório. Nenhuma credencial deve ser incluída na documentação.

### Limitações e checklist final
- Teste E2E original exige Supabase de teste separado e não foi executado; o log mostra a marcação de não execução apesar do resumo da regressão original; na última execução foram 222 aprovações e zero falhas.
- Retestar edição de dois bens distintos, paginação real, estados de erro, bordas de validação e resoluções 320/400/768px.
- Retorno 404 legado /usuario/listar-metas confirmado como Nenhuma meta encontrada, comportamento original para lista vazia.
- Validar Swagger Editor, DDL em ambiente limpo e aceitação do CookieAuth pelo professor; não inventar suporte a Bearer.
- Stash revisado, ajustes integrados à main (58cb44c); conferir autorização e revisão final do histórico antes de publicar.
- Confirmar ineditismo e Kanban; transmitir credenciais ao professor privadamente e confirmar aceitação da modalidade; completar testes online ainda não evidenciados. Identificação e links do Render atualizados.
