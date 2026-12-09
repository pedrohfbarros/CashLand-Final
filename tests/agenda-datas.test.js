import test from 'node:test';
import assert from 'node:assert/strict';
import { schemaCriarAgenda, schemaEditarAgenda, schemaListarAgenda } from '../src/validacoes/agenda.js';

const base = { titulo: 'Compromisso de teste', tipo: 'Pagamento' };
for (const data of ['2000-01-01', '2100-12-31', '2024-02-29', '2026-12-20']) {
    test(`RF-FINAL01 aceita data ${data}`, () => {
        assert.equal(schemaCriarAgenda.validate({ ...base, data_vencimento: data }).error, undefined);
        assert.equal(schemaEditarAgenda.validate({ data_vencimento: data }).error, undefined);
        assert.equal(schemaListarAgenda.validate({ inicio: data, fim: data }).error, undefined);
    });
}
for (const data of ['0206-12-31', '1999-12-31', '2101-01-01', '2026-02-30', '2026-02-29', '0000-01-01']) {
    test(`RF-FINAL01 rejeita data ${data}`, () => {
        assert.ok(schemaCriarAgenda.validate({ ...base, data_vencimento: data }).error);
        assert.ok(schemaEditarAgenda.validate({ data_vencimento: data }).error);
        assert.ok(schemaListarAgenda.validate({ inicio: data }).error);
        assert.ok(schemaListarAgenda.validate({ fim: data }).error);
    });
}
test('RF-FINAL01 rejeita periodo invertido', () => {
    assert.ok(schemaListarAgenda.validate({ inicio: '2026-12-31', fim: '2026-12-01' }).error);
});
