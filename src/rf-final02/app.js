(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const filtro = $('pat-filter'), form = $('pat-form'), dialog = $('pat-dialog'), excluirDialog = $('pat-delete-dialog');
    const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
    const limite = 10;
    let pagina = 1, total = 0, consulta = 0, editarId = null, excluirId = null;
    let filtros = new URLSearchParams(), salvando = false, excluindo = false, abrindo = false;
    const tipos = { Imovel: 'Imóvel', Veiculo: 'Veículo', Investimento: 'Investimento', Equipamento: 'Equipamento', Outros: 'Outros bens' };
    const dataBR = v => typeof v === 'string' ? v.split('-').reverse().join('/') : '—';
    function hoje() {
        const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
        return ['year','month','day'].map(k => p.find(x => x.type === k).value).join('-');
    }
    const percentual = v => v == null ? 'Não aplicável' : `${Number(v)>0?'+':''}${decimal.format(Number(v))}%`;
    const variacao = v => `${Number(v)>0?'+ ':''}${moeda.format(Number(v))}`;
    function cor(el, v) { el.classList.toggle('pat-positive', Number(v)>0); el.classList.toggle('pat-negative', Number(v)<0); }
    function aviso(id, texto, erro = false) { const el = $(id); el.textContent = texto; el.hidden = !texto; el.dataset.error = String(erro); }
    async function api(url, options = {}) {
        const r = await fetch(url, { ...options, credentials: 'same-origin', cache: 'no-store' });
        if (r.status === 401) { location.replace('/login'); throw new Error('Sessão expirada.'); }
        const body = r.status === 204 ? null : await r.json().catch(() => null);
        if (!r.ok) { const detalhes = Array.isArray(body?.erros) ? body.erros.map(e => e.mensagem).join(' ') : ''; throw new Error([body?.mensagem || `Não foi possível concluir a operação (HTTP ${r.status}).`, detalhes].filter(Boolean).join(' ')); }
        return body;
    }
    function celula(row, texto) { const td = row.insertCell(); td.textContent = texto; return td; }
    function botao(texto, callback) { const b = document.createElement('button'); b.type='button'; b.textContent=texto; b.addEventListener('click', callback); return b; }
    function render(dados, resumo) {
        $('pat-rows').replaceChildren();
        for (const item of dados) {
            const row = $('pat-rows').insertRow();
            const nome = celula(row, item.nome); const info = document.createElement('small'); info.textContent = tipos[item.tipo] || item.tipo; nome.append(info);
            celula(row, dataBR(item.data_aquisicao)); celula(row, moeda.format(Number(item.valor_aquisicao))); celula(row, moeda.format(Number(item.valor_atual)));
            const v = celula(row, variacao(item.variacao)); const p = document.createElement('small'); p.textContent = percentual(item.variacao_percentual); v.append(p); cor(v,item.variacao); cor(p,item.variacao);
            celula(row,'').append(botao('Editar', () => abrirEdicao(item.id_patrimonio)), botao('Excluir', () => abrirExclusao(item)));
        }
        $('pat-atual').textContent = moeda.format(Number(resumo.valor_atual)); $('pat-aquisicao').textContent = moeda.format(Number(resumo.valor_aquisicao));
        $('pat-variacao').textContent = variacao(resumo.variacao); $('pat-percentual').textContent = percentual(resumo.variacao_percentual); cor($('pat-variacao'),resumo.variacao); cor($('pat-percentual'),resumo.variacao);
        $('pat-total').textContent = String(resumo.total_bens);
        $('pat-count').textContent = `${total} bem(ns) encontrado(s)`; $('pat-page').textContent = `Página ${pagina} de ${Math.max(1, Math.ceil(total/limite))}`;
        $('pat-empty').textContent = 'Nenhum bem encontrado.'; $('pat-empty').hidden = dados.length > 0;
        $('pat-prev').disabled = pagina<=1; $('pat-next').disabled = pagina*limite>=total;
    }
    async function carregar() {
        const atual = ++consulta, q = new URLSearchParams(filtros); q.set('pagina',pagina); q.set('limite',limite);
        $('pat-prev').disabled = $('pat-next').disabled = true; $('pat-rows').replaceChildren(); $('pat-empty').textContent='Carregando bens…'; $('pat-empty').hidden=false; $('pat-count').textContent='';
        for(const id of ['pat-atual','pat-aquisicao','pat-variacao','pat-percentual','pat-total']) { $(id).textContent='—'; cor($(id),0); }
        try {
            const [result,resumo] = await Promise.all([api(`/api/patrimonio?${q}`),api('/api/patrimonio/resumo')]);
            if(atual!==consulta) return;
            if(!Array.isArray(result?.dados) || !resumo || !Number.isFinite(Number(result.total)) || !Number.isFinite(Number(resumo.total_bens))) throw new Error('Resposta inesperada do patrimônio.');
            total=Number(result.total); if(pagina>1 && (pagina-1)*limite>=total) { pagina=Math.max(1,Math.ceil(total/limite)); return carregar(); }
            render(result.dados,resumo);
        } catch(e) { if(atual!==consulta) return; $('pat-empty').textContent='Não foi possível carregar os bens.'; aviso('pat-message',e.message,true); }
    }
    function prepararForm(item=null) {
        form.reset(); editarId=item?.id_patrimonio ?? null; form.elements.data_aquisicao.max=hoje();
        if(item) for(const chave of ['nome','tipo','descricao','data_aquisicao','valor_aquisicao','valor_atual']) form.elements[chave].value=item[chave]??'';
        $('pat-dialog-title').textContent=item?'Editar bem':'Novo bem'; aviso('pat-form-error',''); dialog.showModal();
    }
    async function abrirEdicao(id) { if(abrindo) return; abrindo=true; try { prepararForm(await api(`/api/patrimonio/${id}`)); } catch(e) { aviso('pat-message',e.message,true); } finally { abrindo=false; } }
    $('pat-new').addEventListener('click',()=> { if(!abrindo) prepararForm(); });
    const fechar=()=>{ if(!salvando) dialog.close(); }; $('pat-close').addEventListener('click',fechar); $('pat-cancel').addEventListener('click',fechar);
    dialog.addEventListener('cancel',e=>{if(salvando)e.preventDefault();});
    form.addEventListener('submit',async e=>{
        e.preventDefault(); form.elements.data_aquisicao.max=hoje(); if(salvando||!form.reportValidity())return;
        const f=new FormData(form); const payload={nome:String(f.get('nome')).trim(),tipo:f.get('tipo'),descricao:String(f.get('descricao')).trim()||null,data_aquisicao:f.get('data_aquisicao'),valor_aquisicao:Number(f.get('valor_aquisicao')),valor_atual:Number(f.get('valor_atual'))};
        if(!payload.nome){aviso('pat-form-error','Informe o nome do bem.',true);return;}
        salvando=true; $('pat-save').disabled=true; aviso('pat-form-error',''); const edicao=editarId!==null;
        try { await api(edicao?`/api/patrimonio/${editarId}`:'/api/patrimonio',{method:edicao?'PATCH':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}); dialog.close(); aviso('pat-message',edicao?'Bem atualizado com sucesso.':'Bem cadastrado com sucesso.'); if(!edicao){for(const campo of filtro.elements)if(campo.name)campo.value='';filtros=new URLSearchParams();pagina=1;} await carregar(); }
        catch(err){aviso('pat-form-error',err.message,true);} finally{salvando=false;$('pat-save').disabled=false;}
    });
    function abrirExclusao(item){ excluirId=item.id_patrimonio;$('pat-delete-text').textContent=`Bem: ${item.nome}`;aviso('pat-delete-error','');excluirDialog.showModal(); }
    $('pat-cancel-delete').addEventListener('click',()=>{if(!excluindo)excluirDialog.close();}); excluirDialog.addEventListener('cancel',e=>{if(excluindo)e.preventDefault();});
    $('pat-confirm-delete').addEventListener('click',async()=>{if(excluindo||excluirId===null)return;excluindo=true;$('pat-confirm-delete').disabled=true;try{await api(`/api/patrimonio/${excluirId}`,{method:'DELETE'});excluirDialog.close();aviso('pat-message','Bem excluído com sucesso.');await carregar();}catch(e){aviso('pat-delete-error',e.message,true);}finally{excluindo=false;$('pat-confirm-delete').disabled=false;}});
    filtro.addEventListener('submit',e=>{e.preventDefault();filtros=new URLSearchParams();for(const [k,v] of new FormData(filtro))if(String(v).trim())filtros.set(k,String(v).trim());pagina=1;aviso('pat-message','');carregar();});
    filtro.addEventListener('reset',()=>{filtros=new URLSearchParams();pagina=1;aviso('pat-message','');carregar();});
    $('pat-prev').addEventListener('click',()=>{if(pagina>1){pagina--;carregar();}});$('pat-next').addEventListener('click',()=>{if(pagina*limite<total){pagina++;carregar();}});
    $('meuForm-Logout').addEventListener('submit',async e=>{e.preventDefault();try{await api('/logout',{method:'POST'});localStorage.removeItem('tipo');location.replace('/login');}catch(e){aviso('pat-message',e.message,true);}});
    async function iniciar(){try{const usuario=await protegerPagina();if(!usuario){$('pat-loading').textContent='Não foi possível verificar a sessão. Atualize a página.';return;}$('nome-usuario').textContent=String(usuario.nome||'').split(' ')[0];$('pat-loading').hidden=true;$('container').hidden=false;atualizarSaldoUsuario(usuario.id_usuario);await carregar();}catch(e){$('pat-loading').textContent='Não foi possível iniciar o patrimônio.';}}
    iniciar();
})();
