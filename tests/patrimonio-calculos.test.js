import test from 'node:test';
import assert from 'node:assert/strict';
import { apresentarPatrimonio, hojePatrimonio } from '../src/utils/patrimonio.js';
for (const [a,b,d,p] of [[50000,65000,15000,30],[80000,75000,-5000,-6.25],[10000,10000,0,0],[0,250,250,null],[0,0,0,null],[0.3,0.1,-0.2,-66.67],[100,0,-100,-100]]) {
    test(`RF-FINAL02 calcula variação ${a} → ${b}`, () => {
        const r = apresentarPatrimonio({ valor_aquisicao:a, valor_atual:b });
        assert.equal(r.variacao,d); assert.equal(r.variacao_percentual,p);
    });
}
test('RF-FINAL02 data corrente respeita São Paulo na virada UTC', () => {
    assert.equal(hojePatrimonio(new Date('2026-12-09T01:00:00Z')), '2026-12-08');
});
