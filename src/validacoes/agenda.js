import Joi from 'joi';

const id = Joi.number().integer().min(1).max(2147483647);
const data = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).custom((valor, helpers) => {
    const d = new Date(`${valor}T00:00:00.000Z`);
    if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== valor || valor.startsWith('0000')) {
        return helpers.error('any.invalid');
    }
    if (valor < '2000-01-01' || valor > '2100-12-31') {
        return helpers.error('agenda.dataIntervalo');
    }
    return valor;
}).messages({
    'agenda.dataIntervalo': '{{#label}} deve estar entre 01/01/2000 e 31/12/2100.'
});
const tipo = Joi.string().valid('Pagamento', 'Recebimento', 'Outro');
const prioridade = Joi.string().valid('Baixa', 'Media', 'Alta');
const status = Joi.string().valid('Pendente', 'Concluido');

export const schemaIdAgenda = Joi.object({ id_agenda: id.required() });

const campos = {
    titulo: Joi.string().trim().min(1).max(100),
    descricao: Joi.string().trim().max(1000).allow('', null),
    id_categoria: id.allow(null),
    valor_estimado: Joi.number().min(0).max(999999.99).precision(2).strict(),
    data_vencimento: data,
    tipo,
    prioridade,
    status
};

export const schemaCriarAgenda = Joi.object({
    ...campos,
    titulo: campos.titulo.required(),
    data_vencimento: data.required(),
    tipo: tipo.required(),
    valor_estimado: campos.valor_estimado.default(0),
    prioridade: prioridade.default('Media'),
    status: status.default('Pendente')
});

export const schemaEditarAgenda = Joi.object(campos).min(1);

export const schemaListarAgenda = Joi.object({
    tipo,
    prioridade,
    status: Joi.string().valid('Pendente', 'Concluido', 'Vencido'),
    inicio: data,
    fim: data,
    pagina: Joi.number().integer().min(1).max(100000).default(1),
    limite: Joi.number().integer().min(1).max(100).default(50)
}).custom((valor, helpers) => {
    if (valor.inicio && valor.fim && valor.inicio > valor.fim) {
        return helpers.error('any.invalid');
    }
    return valor;
});

// Valida cada origem separadamente (PATCH tem params E body).
export function validarAgenda(schema, origem) {
    return (req, res, next) => {
        const { error, value } = schema.validate(req[origem] ?? {}, {
            abortEarly: false,
            allowUnknown: false,
            messages: {
                'any.required': '{{#label}} é obrigatório.',
                'any.only': '{{#label}} possui uma opção inválida.',
                'any.invalid': '{{#label}} possui um valor ou intervalo inválido.',
                'object.unknown': '{{#label}} não é permitido.',
                'object.min': 'Informe pelo menos um campo para editar.',
                'string.empty': '{{#label}} não pode ficar vazio.',
                'string.pattern.base': '{{#label}} deve estar no formato AAAA-MM-DD.',
                'string.max': '{{#label}} excede o tamanho permitido.',
                'number.base': '{{#label}} deve ser um número.',
                'number.integer': '{{#label}} deve ser inteiro.',
                'number.min': '{{#label}} está abaixo do mínimo permitido.',
                'number.max': '{{#label}} está acima do máximo permitido.',
                'number.precision': '{{#label}} deve ter até duas casas decimais.'
            }
        });
        if (error) {
            return res.status(400).json({
                mensagem: 'Dados inválidos.',
                erros: error.details.map(d => ({ campo: d.path.join('.'), mensagem: d.message }))
            });
        }
        req.agendaValidada ??= {};
        req.agendaValidada[origem] = value;
        next();
    };
}
