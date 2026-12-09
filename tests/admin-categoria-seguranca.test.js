import './helpers/ambiente-local.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import supabase from '../src/config/supabase.js';
import { listarCategorias } from '../src/controllers/adminCategoriaController.js';

// Banco simulado: não usa credenciais reais e não realiza operações de escrita.
test('consulta administrativa por categoria e usuario nao solicita dados sensiveis', async t => {
    const filtros = [];
    const categoria = { id_categoria: 30, id_usuario: 20, nome: 'Categoria de teste', usuarios: { id_usuario: 20, nome: 'Usuario de teste' } };
    let selecao;
    let status;
    let corpo;
    const builder = {
        select(campos) { selecao = campos; return this; },
        eq(campo, valor) { filtros.push([campo, valor]); return this; },
        async maybeSingle() { return { data: categoria, error: null }; }
    };
    t.mock.method(supabase, 'from', tabela => {
        assert.equal(tabela, 'categorias');
        return builder;
    });
    const res = {
        status(codigo) { status = codigo; return this; },
        json(dados) { corpo = dados; return this; }
    };
    await listarCategorias({ query: { id_categoria: 30, id_usuario: 20 } }, res);
    assert.equal(selecao.replace(/\s/g, ''), '*,usuarios!inner(id_usuario,nome)');
    assert.deepEqual(filtros, [['id_categoria', 30], ['id_usuario', 20]]);
    assert.equal(status, 200);
    assert.deepEqual(corpo, categoria);
    assert.deepEqual(Object.keys(corpo.usuarios).sort(), ['id_usuario', 'nome']);
});
