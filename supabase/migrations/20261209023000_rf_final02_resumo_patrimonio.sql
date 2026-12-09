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
