(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const filtro = $('ag-filter');
    const form = $('ag-form');
    const dialog = $('ag-dialog');
    const excluirDialog = $('ag-delete-dialog');
    const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const paginaLimite = 10;
    let pagina = 1, total = 0, editarId = null, excluirId = null, consulta = 0;
    let filtrosAtivos = new URLSearchParams();
    let salvando = false, excluindo = false, abrindo = false, categorias = [];
    const traduz = v => ({ Media: 'Média', Concluido: 'Concluído' })[v] || v;
    const dataBR = v => typeof v === 'string' ? v.split('-').reverse().join('/') : '—';
    function aviso(id, texto, erro = false) {
        const el = $(id);
        el.textContent = texto;
        el.hidden = !texto;
        el.dataset.error = String(erro);
    }
    async function api(url, options = {}) {
        const r = await fetch(url, { ...options, credentials: 'same-origin', cache: 'no-store' });
        if (r.status === 401) { location.replace('/login'); throw new Error('Sessão expirada.'); }
        const body = r.status === 204 ? null : await r.json().catch(() => null);
        if (!r.ok) {
            const detalhes = Array.isArray(body?.erros) ? body.erros.map(e => e.mensagem).join(' ') : '';
            throw new Error([body?.mensagem || `Não foi possível concluir a operação (HTTP ${r.status}).`, detalhes].filter(Boolean).join(' '));
        }
        return body;
    }
    function celula(row, texto) { const td = row.insertCell(); td.textContent = texto; return td; }
    function botao(texto, callback) {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = texto;
        b.addEventListener('click', callback); return b;
    }
    function render(dados) {
        $('ag-rows').replaceChildren();
        let pendentes = 0, vencidos = 0, concluidos = 0, centavos = 0;
        for (const item of dados) {
            const row = $('ag-rows').insertRow();
            const titulo = celula(row, item.titulo);
            const info = document.createElement('small'); info.textContent = item.tipo; titulo.append(info);
            celula(row, dataBR(item.data_vencimento));
            celula(row, moeda.format(Number(item.valor_estimado)));
            celula(row, traduz(item.prioridade));
            const situacao = item.situacao || item.status;
            const badge = document.createElement('span'); badge.className = 'ag-status'; badge.dataset.status = situacao; badge.textContent = traduz(situacao);
            celula(row, '').append(badge);
            const acoes = celula(row, '');
            acoes.append(botao('Editar', () => abrirEdicao(item.id_agenda)), botao('Excluir', () => abrirExclusao(item)));
            if (situacao === 'Pendente') pendentes++;
            else if (situacao === 'Vencido') vencidos++;
            else if (situacao === 'Concluido') concluidos++;
            if (item.tipo === 'Pagamento' && item.status === 'Pendente') centavos += Math.round(Number(item.valor_estimado) * 100);
        }
        $('ag-pending').textContent = pendentes;
        $('ag-overdue').textContent = vencidos;
        $('ag-done').textContent = concluidos;
        $('ag-amount').textContent = moeda.format(centavos / 100);
        $('ag-count').textContent = `${total} compromisso(s) encontrado(s)`;
        $('ag-page').textContent = `Página ${pagina} de ${Math.max(1, Math.ceil(total / paginaLimite))}`;
        $('ag-empty').textContent = 'Nenhum compromisso encontrado.';
        $('ag-empty').hidden = dados.length > 0;
        $('ag-prev').disabled = pagina <= 1;
        $('ag-next').disabled = pagina * paginaLimite >= total;
    }
    async function carregar() {
        const atual = ++consulta;
        const q = new URLSearchParams(filtrosAtivos);
        q.set('pagina', pagina); q.set('limite', paginaLimite);
        $('ag-prev').disabled = $('ag-next').disabled = true;
        $('ag-empty').textContent = 'Carregando compromissos…'; $('ag-empty').hidden = false;
        $('ag-rows').replaceChildren();
        ['ag-pending','ag-overdue','ag-done','ag-amount'].forEach(id => $(id).textContent = '—');
        $('ag-count').textContent = '';
        try {
            const result = await api(`/api/agenda?${q}`);
            if (atual !== consulta) return;
            if (!result || !Array.isArray(result.dados)) throw new Error('Resposta inesperada da agenda.');
            total = result.total;
            if (pagina > 1 && (pagina - 1) * paginaLimite >= total) { pagina = Math.max(1, Math.ceil(total / paginaLimite)); return carregar(); }
            render(result.dados);
        } catch (e) {
            if (atual !== consulta) return;
            $('ag-empty').textContent = 'Não foi possível carregar os compromissos.';
            aviso('ag-message', e.message, true);
        }
    }
    async function carregarCategorias() {
        const data = await api('/usuario/listar-categoria');
        if (!Array.isArray(data)) throw new Error('Não foi possível consultar as categorias.');
        categorias = data;
    }
    function prepararForm(item = null) {
        form.reset(); editarId = item?.id_agenda ?? null;
        const select = form.elements.id_categoria;
        select.replaceChildren(new Option('Sem categoria', ''));
        for (const c of categorias) select.add(new Option(c.nome, c.id_categoria));
        if (item) {
            for (const chave of ['titulo','descricao','tipo','data_vencimento','valor_estimado','prioridade','status','id_categoria']) {
                if (chave === 'id_categoria' && item[chave] != null && !categorias.some(c => String(c.id_categoria) === String(item[chave]))) {
                    throw new Error('Categoria vinculada não está disponível. Atualize a página.');
                }
                form.elements[chave].value = item[chave] ?? '';
            }
        }
        $('ag-dialog-title').textContent = item ? 'Editar compromisso' : 'Novo compromisso';
        aviso('ag-form-error', ''); dialog.showModal();
    }
    async function abrirEdicao(id) {
        if (abrindo) return; abrindo = true;
        try { await carregarCategorias(); prepararForm(await api(`/api/agenda/${id}`)); }
        catch (e) { aviso('ag-message', e.message, true); }
        finally { abrindo = false; }
    }
    $('ag-new').addEventListener('click', async () => {
        if (abrindo) return; abrindo = true;
        try { await carregarCategorias(); prepararForm(); }
        catch (e) { aviso('ag-message', e.message, true); }
        finally { abrindo = false; }
    });
    const fechar = () => { if (!salvando) dialog.close(); };
    $('ag-close').addEventListener('click', fechar); $('ag-cancel').addEventListener('click', fechar);
    dialog.addEventListener('cancel', e => { if (salvando) e.preventDefault(); });
    form.addEventListener('submit', async e => {
        e.preventDefault(); if (salvando || !form.reportValidity()) return;
        const f = new FormData(form);
        const payload = {
            titulo: String(f.get('titulo')).trim(), descricao: String(f.get('descricao')).trim() || null,
            tipo: f.get('tipo'), data_vencimento: f.get('data_vencimento'), valor_estimado: Number(f.get('valor_estimado') || 0),
            prioridade: f.get('prioridade'), status: f.get('status'), id_categoria: f.get('id_categoria') ? Number(f.get('id_categoria')) : null
        };
        if (!payload.titulo) { aviso('ag-form-error', 'Informe o título.', true); return; }
        salvando = true; $('ag-save').disabled = true; aviso('ag-form-error', '');
        const edicao = editarId !== null;
        try {
            await api(edicao ? `/api/agenda/${editarId}` : '/api/agenda', { method: edicao ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            dialog.close(); aviso('ag-message', edicao ? 'Compromisso atualizado com sucesso.' : 'Compromisso cadastrado com sucesso.');
            if (!edicao) { for (const campo of filtro.elements) if (campo.name) campo.value = ''; filtrosAtivos = new URLSearchParams(); pagina = 1; }
            await carregar();
        } catch (err) { aviso('ag-form-error', err.message, true); }
        finally { salvando = false; $('ag-save').disabled = false; }
    });
    function abrirExclusao(item) {
        excluirId = item.id_agenda; $('ag-delete-text').textContent = `Compromisso: ${item.titulo}`;
        aviso('ag-delete-error', ''); excluirDialog.showModal();
    }
    $('ag-cancel-delete').addEventListener('click', () => { if (!excluindo) excluirDialog.close(); });
    excluirDialog.addEventListener('cancel', e => { if (excluindo) e.preventDefault(); });
    $('ag-confirm-delete').addEventListener('click', async () => {
        if (excluindo || excluirId === null) return;
        excluindo = true; $('ag-confirm-delete').disabled = true;
        try { await api(`/api/agenda/${excluirId}`, { method: 'DELETE' }); excluirDialog.close(); aviso('ag-message', 'Compromisso excluído com sucesso.'); await carregar(); }
        catch (e) { aviso('ag-delete-error', e.message, true); }
        finally { excluindo = false; $('ag-confirm-delete').disabled = false; }
    });
    filtro.addEventListener('submit', e => {
        e.preventDefault(); const f = new FormData(filtro);
        if (f.get('inicio') && f.get('fim') && f.get('inicio') > f.get('fim')) { aviso('ag-message', 'A data inicial não pode ser posterior à final.', true); return; }
        filtrosAtivos = new URLSearchParams();
        for (const [k,v] of f) if (v) filtrosAtivos.set(k,v);
        pagina = 1; aviso('ag-message',''); carregar();
    });
    filtro.addEventListener('reset', () => { filtrosAtivos = new URLSearchParams(); pagina = 1; aviso('ag-message',''); carregar(); });
    $('ag-prev').addEventListener('click', () => { if (pagina > 1) { pagina--; carregar(); } });
    $('ag-next').addEventListener('click', () => { if (pagina * paginaLimite < total) { pagina++; carregar(); } });
    $('meuForm-Logout').addEventListener('submit', async e => {
        e.preventDefault();
        try { await api('/logout', { method: 'POST' }); localStorage.removeItem('tipo'); location.replace('/login'); }
        catch (e) { aviso('ag-message', e.message, true); }
    });
    async function iniciar() {
        try {
            const usuario = await protegerPagina();
            if (!usuario) { $('agenda-loading').textContent = 'Não foi possível verificar a sessão. Atualize a página.'; return; }
            $('nome-usuario').textContent = String(usuario.nome || '').split(' ')[0];
            $('agenda-loading').hidden = true; $('container').hidden = false;
            atualizarSaldoUsuario(usuario.id_usuario); await carregar();
        } catch (e) { $('agenda-loading').textContent = 'Não foi possível iniciar a agenda.'; }
    }
    iniciar();
})();
