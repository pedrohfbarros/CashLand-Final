-- RF-FINAL02 — Gerenciar Patrimônio Pessoal
-- Executar uma única vez no Supabase, após public.usuarios.
-- A API deve sempre restringir as operações ao id_usuario da sessão.
BEGIN;

CREATE TABLE public.patrimonio_pessoal (
    id_patrimonio SERIAL PRIMARY KEY,
    id_usuario INTEGER NOT NULL,
    nome VARCHAR(100) NOT NULL,
    tipo VARCHAR(20) NOT NULL,
    descricao VARCHAR(1000),
    data_aquisicao DATE NOT NULL,
    valor_aquisicao NUMERIC(12,2) NOT NULL,
    valor_atual NUMERIC(12,2) NOT NULL,
    data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    data_atualizacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_patrimonio_usuario FOREIGN KEY (id_usuario)
        REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT chk_patrimonio_nome CHECK (char_length(btrim(nome)) >= 1),
    CONSTRAINT chk_patrimonio_tipo CHECK (
        tipo IN ('Imovel', 'Veiculo', 'Investimento', 'Equipamento', 'Outros')
    ),
    CONSTRAINT chk_patrimonio_data_min CHECK (data_aquisicao >= DATE '1900-01-01'),
    CONSTRAINT chk_patrimonio_valor_aquisicao CHECK (valor_aquisicao BETWEEN 0 AND 9999999999.99),
    CONSTRAINT chk_patrimonio_valor_atual CHECK (valor_atual BETWEEN 0 AND 9999999999.99)
);

CREATE INDEX idx_patrimonio_usuario_tipo
    ON public.patrimonio_pessoal (id_usuario, tipo);
CREATE INDEX idx_patrimonio_usuario_data
    ON public.patrimonio_pessoal (id_usuario, data_aquisicao);

-- A regra de data futura depende do dia corrente; validar em INSERT e UPDATE.
CREATE FUNCTION public.validar_atualizar_patrimonio_pessoal()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.data_aquisicao > (CURRENT_TIMESTAMP AT TIME ZONE 'America/Sao_Paulo')::date THEN
        RAISE EXCEPTION 'A data de aquisição não pode ser futura.'
            USING ERRCODE = '23514';
    END IF;
    IF TG_OP = 'UPDATE' THEN
        NEW.data_atualizacao := NOW();
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_patrimonio_validacao_atualizacao
BEFORE INSERT OR UPDATE ON public.patrimonio_pessoal
FOR EACH ROW EXECUTE FUNCTION public.validar_atualizar_patrimonio_pessoal();

ALTER TABLE public.patrimonio_pessoal ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.patrimonio_pessoal FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE public.patrimonio_pessoal_id_patrimonio_seq FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.patrimonio_pessoal TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.patrimonio_pessoal_id_patrimonio_seq TO service_role;

COMMIT;

-- Não cria transações financeiras nem altera saldo de contas.
-- A valorização é calculada a partir dos valores de aquisição e atual.


-- Executar depois do DDL de patrimonio_pessoal. Somente o backend pode chamar.
BEGIN;
CREATE FUNCTION public.resumo_patrimonio_pessoal(p_id_usuario integer)
RETURNS TABLE (total_bens bigint, valor_aquisicao numeric, valor_atual numeric, variacao numeric, variacao_percentual numeric)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
    WITH totais AS (
        SELECT count(*) AS quantidade, coalesce(sum(p.valor_aquisicao), 0) AS a,
               coalesce(sum(p.valor_atual), 0) AS b
        FROM public.patrimonio_pessoal AS p
        WHERE p.id_usuario = p_id_usuario
    )
    SELECT quantidade, a, b, b - a,
           CASE WHEN a = 0 THEN NULL ELSE round((b-a)*100/a, 2) END
    FROM totais;
$$;
REVOKE ALL ON FUNCTION public.resumo_patrimonio_pessoal(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resumo_patrimonio_pessoal(integer) TO service_role;
COMMIT;
