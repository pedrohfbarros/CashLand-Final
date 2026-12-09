import supabase from '../config/supabase.js';

const tabela = 'agenda_financeira';
const campos = 'id_agenda,id_categoria,titulo,descricao,valor_estimado,data_vencimento,tipo,prioridade,status,data_criacao,data_atualizacao';

function hojeSP() {
    const partes = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const get = tipo => partes.find(p => p.type === tipo).value;
    return `${get('year')}-${get('month')}-${get('day')}`;
}

function apresentar(registro, hoje = hojeSP()) {
    return {
        ...registro,
        situacao: registro.status === 'Pendente' && registro.data_vencimento < hoje
            ? 'Vencido' : registro.status
    };
}

function falhaBanco(res, error) {
    if (['23514', '22001', '22003', '22007', '22008', '22P02'].includes(error?.code)) {
        return res.status(400).json({ mensagem: 'Os dados não atendem às regras do cadastro.' });
    }
    if (['23503', '23505'].includes(error?.code)) {
        return res.status(409).json({ mensagem: 'Não foi possível salvar ou excluir devido a um conflito de dados.' });
    }
    return res.status(500).json({ mensagem: 'Não foi possível concluir a operação. Tente novamente mais tarde.' });
}

function naoEncontrado(res) {
    return res.status(404).json({ mensagem: 'Compromisso não encontrado.' });
}

function confirmar(res, id) {
    Object.assign(res.locals.auditoria, { resultado: 'SUCESSO', recursoId: id });
}

async function categoriaPermitida(idCategoria, idUsuario, res) {
    if (idCategoria == null) return true;
    const { data, error } = await supabase.from('categorias')
        .select('id_categoria').eq('id_categoria', idCategoria)
        .eq('id_usuario', idUsuario).maybeSingle();
    if (error) { falhaBanco(res, error); return false; }
    if (!data) {
        res.status(404).json({ mensagem: 'Categoria não encontrada.' });
        return false;
    }
    return true;
}

export async function criarAgenda(req, res) {
    const dados = req.agendaValidada.body;
    const idUsuario = req.usuario.id_usuario;
    if (!await categoriaPermitida(dados.id_categoria, idUsuario, res)) return;
    const { data, error } = await supabase.from(tabela)
        .insert({ ...dados, id_usuario: idUsuario })
        .select(campos).single();
    if (error || !data) return falhaBanco(res, error);
    confirmar(res, data.id_agenda);
    return res.status(201).json(apresentar(data));
}

export async function listarAgenda(req, res) {
    const { tipo, prioridade, status, inicio, fim, pagina, limite } = req.agendaValidada.query;
    const hoje = hojeSP();
    let consulta = supabase.from(tabela).select(campos, { count: 'exact' })
        .eq('id_usuario', req.usuario.id_usuario);
    if (tipo) consulta = consulta.eq('tipo', tipo);
    if (prioridade) consulta = consulta.eq('prioridade', prioridade);
    if (inicio) consulta = consulta.gte('data_vencimento', inicio);
    if (fim) consulta = consulta.lte('data_vencimento', fim);
    if (status === 'Vencido') consulta = consulta.eq('status', 'Pendente').lt('data_vencimento', hoje);
    else if (status === 'Pendente') consulta = consulta.eq('status', 'Pendente').gte('data_vencimento', hoje);
    else if (status === 'Concluido') consulta = consulta.eq('status', 'Concluido');
    const primeiro = (pagina - 1) * limite;
    const { data, error, count } = await consulta.order('data_vencimento', { ascending: true })
        .order('id_agenda', { ascending: true }).range(primeiro, primeiro + limite - 1);
    if (error) return falhaBanco(res, error);
    return res.status(200).json({ dados: (data ?? []).map(r => apresentar(r, hoje)), total: count ?? 0, pagina, limite });
}

export async function detalharAgenda(req, res) {
    const { id_agenda } = req.agendaValidada.params;
    const { data, error } = await supabase.from(tabela).select(campos)
        .eq('id_usuario', req.usuario.id_usuario).eq('id_agenda', id_agenda).maybeSingle();
    if (error) return falhaBanco(res, error);
    if (!data) return naoEncontrado(res);
    return res.status(200).json(apresentar(data));
}

export async function editarAgenda(req, res) {
    const { id_agenda } = req.agendaValidada.params;
    const dados = req.agendaValidada.body;
    const idUsuario = req.usuario.id_usuario;
    if (!await categoriaPermitida(dados.id_categoria, idUsuario, res)) return;
    const { data, error } = await supabase.from(tabela).update(dados)
        .eq('id_usuario', idUsuario).eq('id_agenda', id_agenda).select(campos).maybeSingle();
    if (error) return falhaBanco(res, error);
    if (!data) return naoEncontrado(res);
    confirmar(res, data.id_agenda);
    return res.status(200).json(apresentar(data));
}

export async function excluirAgenda(req, res) {
    const { id_agenda } = req.agendaValidada.params;
    const { data, error } = await supabase.from(tabela).delete()
        .eq('id_usuario', req.usuario.id_usuario).eq('id_agenda', id_agenda)
        .select('id_agenda').maybeSingle();
    if (error) return falhaBanco(res, error);
    if (!data) return naoEncontrado(res);
    confirmar(res, data.id_agenda);
    return res.status(204).end();
}
