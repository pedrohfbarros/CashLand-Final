import supabase from '../config/supabase.js';
import { apresentarPatrimonio } from '../utils/patrimonio.js';

const tabela = 'patrimonio_pessoal';
const campos = 'id_patrimonio,nome,tipo,descricao,data_aquisicao,valor_aquisicao,valor_atual,data_criacao,data_atualizacao';
function falhaBanco(res, error) {
    if (['23514','22001','22003','22007','22008','22P02'].includes(error?.code))
        return res.status(400).json({ mensagem: 'Os dados não atendem às regras do cadastro.' });
    if (['23503','23505'].includes(error?.code))
        return res.status(409).json({ mensagem: 'Conflito de dados.' });
    return res.status(500).json({ mensagem: 'Não foi possível concluir a operação. Tente novamente mais tarde.' });
}
function naoEncontrado(res) { return res.status(404).json({ mensagem: 'Bem patrimonial não encontrado.' }); }
function confirmar(res, id) { Object.assign(res.locals.auditoria, { resultado: 'SUCESSO', recursoId: id }); }

export async function criarPatrimonio(req, res) {
    const { data, error } = await supabase.from(tabela)
        .insert({ ...req.patrimonioValidado.body, id_usuario: req.usuario.id_usuario }).select(campos).single();
    if (error || !data) return falhaBanco(res, error);
    confirmar(res, data.id_patrimonio);
    return res.status(201).json(apresentarPatrimonio(data));
}
export async function listarPatrimonio(req, res) {
    const { tipo, pesquisa, pagina, limite } = req.patrimonioValidado.query;
    let consulta = supabase.from(tabela).select(campos, { count: 'exact' }).eq('id_usuario', req.usuario.id_usuario);
    if (tipo) consulta = consulta.eq('tipo', tipo);
    if (pesquisa) consulta = consulta.ilike('nome', `%${pesquisa.replace(/[\\%_]/g, '\\$&')}%`);
    const primeiro = (pagina - 1) * limite;
    const { data, error, count } = await consulta.order('nome', { ascending: true })
        .order('id_patrimonio', { ascending: true }).range(primeiro, primeiro + limite - 1);
    if (error) return falhaBanco(res, error);
    return res.status(200).json({ dados: (data ?? []).map(apresentarPatrimonio), total: count ?? 0, pagina, limite });
}
export async function resumirPatrimonio(req, res) {
    const { data, error } = await supabase.rpc('resumo_patrimonio_pessoal', { p_id_usuario: req.usuario.id_usuario }).single();
    if (error || !data) return falhaBanco(res, error);
    return res.status(200).json(data);
}
export async function detalharPatrimonio(req, res) {
    const { id_patrimonio } = req.patrimonioValidado.params;
    const { data, error } = await supabase.from(tabela).select(campos)
        .eq('id_usuario', req.usuario.id_usuario).eq('id_patrimonio', id_patrimonio).maybeSingle();
    if (error) return falhaBanco(res, error);
    if (!data) return naoEncontrado(res);
    return res.status(200).json(apresentarPatrimonio(data));
}
export async function editarPatrimonio(req, res) {
    const { id_patrimonio } = req.patrimonioValidado.params;
    const { data, error } = await supabase.from(tabela).update(req.patrimonioValidado.body)
        .eq('id_usuario', req.usuario.id_usuario).eq('id_patrimonio', id_patrimonio).select(campos).maybeSingle();
    if (error) return falhaBanco(res, error);
    if (!data) return naoEncontrado(res);
    confirmar(res, data.id_patrimonio);
    return res.status(200).json(apresentarPatrimonio(data));
}
export async function excluirPatrimonio(req, res) {
    const { id_patrimonio } = req.patrimonioValidado.params;
    const { data, error } = await supabase.from(tabela).delete()
        .eq('id_usuario', req.usuario.id_usuario).eq('id_patrimonio', id_patrimonio).select('id_patrimonio').maybeSingle();
    if (error) return falhaBanco(res, error);
    if (!data) return naoEncontrado(res);
    confirmar(res, data.id_patrimonio);
    return res.status(204).end();
}
