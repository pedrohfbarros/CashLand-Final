import Joi from 'joi';
import { hojePatrimonio } from '../utils/patrimonio.js';

const id = Joi.number().integer().min(1).max(2147483647);
const tipo = Joi.string().valid('Imovel', 'Veiculo', 'Investimento', 'Equipamento', 'Outros');
const data = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).custom((valor, helpers) => {
    const d = new Date(`${valor}T00:00:00.000Z`);
    if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== valor || valor < '1900-01-01') {
        return helpers.error('any.invalid');
    }
    if (valor > hojePatrimonio()) return helpers.error('patrimonio.dataFutura');
    return valor;
}).messages({ 'patrimonio.dataFutura': 'A data de aquisição não pode ser futura.' });
const dinheiro = Joi.number().min(0).max(9999999999.99).precision(2).strict();
const campos = {
    nome: Joi.string().trim().min(1).max(100), tipo,
    descricao: Joi.string().trim().max(1000).allow('', null),
    data_aquisicao: data, valor_aquisicao: dinheiro, valor_atual: dinheiro
};
export const schemaIdPatrimonio = Joi.object({ id_patrimonio: id.required() });
export const schemaCriarPatrimonio = Joi.object({ ...campos,
    nome: campos.nome.required(), tipo: tipo.required(), data_aquisicao: data.required(),
    valor_aquisicao: dinheiro.required(), valor_atual: dinheiro.required()
});
export const schemaEditarPatrimonio = Joi.object(campos).min(1);
export const schemaListarPatrimonio = Joi.object({
    tipo, pesquisa: Joi.string().trim().max(100).allow(''),
    pagina: Joi.number().integer().min(1).max(100000).default(1),
    limite: Joi.number().integer().min(1).max(100).default(50)
});
export function validarPatrimonio(schema, origem) {
    return (req, res, next) => {
        const { error, value } = schema.validate(req[origem] ?? {}, { abortEarly: false, allowUnknown: false,
            messages: {
                'any.required': '{{#label}} é obrigatório.', 'any.only': '{{#label}} possui uma opção inválida.',
                'any.invalid': '{{#label}} possui valor inválido ou data anterior a 01/01/1900.',
                'object.unknown': '{{#label}} não é permitido.', 'object.min': 'Informe pelo menos um campo para editar.',
                'string.empty': '{{#label}} não pode ficar vazio.', 'string.max': '{{#label}} excede o tamanho permitido.',
                'string.pattern.base': '{{#label}} deve estar no formato AAAA-MM-DD.',
                'number.base': '{{#label}} deve ser um número.', 'number.min': '{{#label}} está abaixo do mínimo permitido.',
                'number.max': '{{#label}} está acima do máximo permitido.', 'number.integer': '{{#label}} deve ser inteiro.',
                'number.precision': '{{#label}} deve ter até duas casas decimais.'
            }
        });
        if (error) return res.status(400).json({ mensagem: 'Dados inválidos.',
            erros: error.details.map(d => ({ campo: d.path.join('.'), mensagem: d.message })) });
        req.patrimonioValidado ??= {};
        req.patrimonioValidado[origem] = value;
        next();
    };
}
