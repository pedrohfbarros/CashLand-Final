-- RF-FINAL01 — Gerenciar Agenda Financeira
-- DDL consolidado a partir dos quatro CSVs do Supabase (08/12/2026).
-- Instalação nova: executar após public.usuarios e public.categorias.
-- NÃO executar no banco cashland-final já configurado: a tabela existe.
-- Este script é uma alternativa consolidada às alterações incrementais da agenda.
-- Pré-requisito: role service_role do Supabase existente.
BEGIN;
CREATE TABLE public.agenda_financeira (
    id_agenda SERIAL NOT NULL,
    id_usuario INTEGER NOT NULL,
    id_categoria INTEGER,
    titulo VARCHAR(120) NOT NULL,
    descricao TEXT,
    valor_estimado NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    data_vencimento DATE NOT NULL,
    prioridade VARCHAR(20) NOT NULL DEFAULT 'Media',
    status VARCHAR(20) NOT NULL DEFAULT 'Pendente',
    data_criacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    data_atualizacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    tipo VARCHAR(20) NOT NULL,
    CONSTRAINT agenda_financeira_pkey PRIMARY KEY (id_agenda),
    CONSTRAINT chk_agenda_data_vencimento_intervalo CHECK (data_vencimento BETWEEN DATE '2000-01-01' AND DATE '2100-12-31'),
    CONSTRAINT chk_agenda_prioridade CHECK (prioridade IN ('Baixa','Media','Alta')),
    CONSTRAINT chk_agenda_status CHECK (status IN ('Pendente','Concluido')),
    CONSTRAINT chk_agenda_tipo CHECK (tipo IN ('Pagamento','Recebimento','Outro')),
    CONSTRAINT chk_agenda_valor_estimado CHECK (valor_estimado >= 0),
    CONSTRAINT fk_agenda_categoria FOREIGN KEY (id_categoria) REFERENCES public.categorias(id_categoria) ON DELETE SET NULL,
    CONSTRAINT fk_agenda_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE
);
CREATE INDEX idx_agenda_financeira_usuario ON public.agenda_financeira (id_usuario);
CREATE INDEX idx_agenda_financeira_vencimento ON public.agenda_financeira (data_vencimento);
CREATE INDEX idx_agenda_financeira_status ON public.agenda_financeira (status);
CREATE INDEX idx_agenda_usuario_vencimento ON public.agenda_financeira (id_usuario, data_vencimento);
CREATE OR REPLACE FUNCTION public.atualizar_timestamp_agenda_financeira()
RETURNS trigger LANGUAGE plpgsql AS $function$
BEGIN
    NEW.data_atualizacao = NOW();
    RETURN NEW;
END;
$function$;
CREATE TRIGGER trg_agenda_financeira_atualizacao BEFORE UPDATE ON public.agenda_financeira
FOR EACH ROW EXECUTE FUNCTION public.atualizar_timestamp_agenda_financeira();
ALTER TABLE public.agenda_financeira ENABLE ROW LEVEL SECURITY;
-- A API usa service_role no servidor; o isolamento é aplicado no controller.
REVOKE ALL ON TABLE public.agenda_financeira FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE public.agenda_financeira_id_agenda_seq FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.agenda_financeira TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.agenda_financeira_id_agenda_seq TO service_role;
COMMIT;
-- Limites adicionais da API: titulo <= 100, descricao <= 1000,
-- valor_estimado <= 999999.99. Status Vencido é calculado, não armazenado.
