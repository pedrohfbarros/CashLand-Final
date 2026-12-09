import test from 'node:test';
import assert from 'node:assert/strict';
import { schemaCriarPatrimonio, schemaEditarPatrimonio, schemaListarPatrimonio, schemaIdPatrimonio } from '../src/validacoes/patrimonio.js';
import { hojePatrimonio } from '../src/utils/patrimonio.js';
const base = { nome:'Bem de teste', tipo:'Veiculo', data_aquisicao:'2024-02-29', valor_aquisicao:50000, valor_atual:65000 };
for (const tipo of ['Imovel','Veiculo','Investimento','Equipamento','Outros']) {
    test(`RF-FINAL02 aceita tipo ${tipo}`, () => assert.equal(schemaCriarPatrimonio.validate({...base,tipo}).error,undefined));
}
for (const [nome,campos] of [
    ['nome vazio',{nome:'   '}], ['tipo inválido',{tipo:'X'}], ['data futura',{data_aquisicao:'9999-12-31'}],
    ['data anterior a 1900',{data_aquisicao:'1899-12-31'}], ['data inexistente',{data_aquisicao:'2026-02-30'}],
    ['valor negativo',{valor_aquisicao:-1}], ['valor atual negativo',{valor_atual:-1}],
    ['três casas decimais',{valor_atual:1.001}], ['valor acima do limite',{valor_atual:10000000000}],
    ['id_usuario fornecido pelo cliente',{id_usuario:2}], ['valor atual ausente',{valor_atual:undefined}]
]) {
    test(`RF-FINAL02 rejeita ${nome}`, () => assert.ok(schemaCriarPatrimonio.validate({...base,...campos}).error));
}
test('RF-FINAL02 aceita hoje e aquisição zero', () => assert.equal(schemaCriarPatrimonio.validate({...base,data_aquisicao:hojePatrimonio(),valor_aquisicao:0}).error,undefined));
test('RF-FINAL02 edição parcial válida e rejeita alteração do proprietário', () => {
    assert.equal(schemaEditarPatrimonio.validate({valor_atual:0}).error,undefined);
    assert.ok(schemaEditarPatrimonio.validate({id_usuario:2}).error);
    assert.ok(schemaEditarPatrimonio.validate({}).error);
});
test('RF-FINAL02 paginação padrão e limites', () => {
    assert.deepEqual(schemaListarPatrimonio.validate({}).value,{pagina:1,limite:50});
    assert.ok(schemaListarPatrimonio.validate({limite:101}).error);
    assert.ok(schemaListarPatrimonio.validate({id_usuario:2}).error);
});
test('RF-FINAL02 identificador inválido', () => assert.ok(schemaIdPatrimonio.validate({id_patrimonio:0}).error));
