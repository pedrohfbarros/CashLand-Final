-- RF-FINAL01: validacao de intervalo de datas.
-- Requer public.agenda_financeira existente.
-- Se houver dados fora do intervalo, a transacao falha sem alterar registros.
BEGIN;
ALTER TABLE public.agenda_financeira
    ADD CONSTRAINT chk_agenda_data_vencimento_intervalo
    CHECK (data_vencimento BETWEEN DATE '2000-01-01' AND DATE '2100-12-31');
COMMIT;
