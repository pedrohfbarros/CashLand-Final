# Regressão após a correção administrativa — 09/12/2026

- Comando específico: `node --test tests/admin-categoria-seguranca.test.js` — 1 aprovado, 0 falhas.
- Comando geral: `npm test` — 222 aprovações, 0 falhas, duração 5404,3228 ms.
- O teste direcionado verifica que a consulta administrativa por categoria e usuário não solicita dados sensíveis, usando banco simulado.
- O log registra que o E2E IDOR com Supabase separado não foi executado, apesar do contador final de skipped igual a zero.
- O resultado não demonstra a execução da correção administrativa em produção. Publicação desse ajuste e teste online ainda devem ser confirmados.
- Fonte: saída do terminal fornecida pelo responsável em 09/12/2026.
