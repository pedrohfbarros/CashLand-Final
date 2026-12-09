# RF-FINAL02 — Regressão final

Execução local informada em 09/12/2026, comando `npm test`.

```text
✔ RF-FINAL02 calcula variação 50000 → 65000 (2.0264ms)
✔ RF-FINAL02 calcula variação 80000 → 75000 (0.2789ms)
✔ RF-FINAL02 calcula variação 10000 → 10000 (1.4775ms)
✔ RF-FINAL02 calcula variação 0 → 250 (0.2603ms)
✔ RF-FINAL02 calcula variação 0 → 0 (0.2414ms)
✔ RF-FINAL02 calcula variação 0.3 → 0.1 (0.2346ms)
✔ RF-FINAL02 calcula variação 100 → 0 (0.2591ms)
✔ RF-FINAL02 data corrente respeita São Paulo na virada UTC (52.9762ms)
✔ RF-FINAL02 aceita tipo Imovel (75.2455ms)
✔ RF-FINAL02 aceita tipo Veiculo (3.3977ms)
✔ RF-FINAL02 aceita tipo Investimento (1.9059ms)
✔ RF-FINAL02 aceita tipo Equipamento (0.9702ms)
✔ RF-FINAL02 aceita tipo Outros (2.0676ms)
✔ RF-FINAL02 rejeita nome vazio (2.3719ms)
✔ RF-FINAL02 rejeita tipo inválido (1.5202ms)
✔ RF-FINAL02 rejeita data futura (1.2048ms)
✔ RF-FINAL02 rejeita data anterior a 1900 (2.9805ms)
✔ RF-FINAL02 rejeita data inexistente (1.2082ms)
✔ RF-FINAL02 rejeita valor negativo (1.6556ms)
✔ RF-FINAL02 rejeita valor atual negativo (1.4091ms)
✔ RF-FINAL02 rejeita três casas decimais (1.2243ms)
✔ RF-FINAL02 rejeita valor acima do limite (2.7373ms)
✔ RF-FINAL02 rejeita id_usuario fornecido pelo cliente (2.3173ms)
✔ RF-FINAL02 rejeita valor atual ausente (1.0152ms)
✔ RF-FINAL02 aceita hoje e aquisição zero (2.5315ms)
✔ RF-FINAL02 edição parcial válida e rejeita alteração do proprietário (0.8408ms)
✔ RF-FINAL02 paginação padrão e limites (6.5273ms)
✔ RF-FINAL02 identificador inválido (0.5675ms)
ℹ tests 221
ℹ suites 1
ℹ pass 221
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 5073.8281
```

O teste E2E IDOR original foi marcado como não executado por exigir Supabase separado, apesar do contador skipped 0 no resumo. Os cenários manuais foram realizados com dois usuários.

`npm start`: servidor porta 3000, conexão com Supabase OK. O tempo da suíte não é medida de latência da API.
