import { Router } from 'express';
import { auditar } from '../middlewares/AuditoriaRota.js';
import { autenticar } from '../middlewares/Autenticacao.js';
import { limitadorCriacao, limitadorListagemComum, limitadorEdicaoComum, limitadorExclusaoComum } from '../middlewares/RateLimit.js';
import { validarPatrimonio, schemaIdPatrimonio, schemaCriarPatrimonio, schemaEditarPatrimonio, schemaListarPatrimonio } from '../validacoes/patrimonio.js';
import { criarPatrimonio, listarPatrimonio, detalharPatrimonio, editarPatrimonio, excluirPatrimonio, resumirPatrimonio } from '../controllers/patrimonioController.js';

const router = Router();
const recurso = req => req.patrimonioValidado?.params?.id_patrimonio ?? null;
const protegerCache = (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); };

router.post('/', auditar('PATRIMONIO_CRIAR', recurso, true), limitadorCriacao, autenticar, protegerCache,
    validarPatrimonio(schemaCriarPatrimonio, 'body'), criarPatrimonio);
router.get('/', auditar('PATRIMONIO_LISTAR'), limitadorListagemComum, autenticar, protegerCache,
    validarPatrimonio(schemaListarPatrimonio, 'query'), listarPatrimonio);
router.get('/resumo', auditar('PATRIMONIO_RESUMO'), limitadorListagemComum, autenticar, protegerCache, resumirPatrimonio);
router.get('/:id_patrimonio', auditar('PATRIMONIO_DETALHAR', recurso), limitadorListagemComum, autenticar, protegerCache,
    validarPatrimonio(schemaIdPatrimonio, 'params'), detalharPatrimonio);
router.patch('/:id_patrimonio', auditar('PATRIMONIO_EDITAR', recurso, true), limitadorEdicaoComum, autenticar, protegerCache,
    validarPatrimonio(schemaIdPatrimonio, 'params'), validarPatrimonio(schemaEditarPatrimonio, 'body'), editarPatrimonio);
router.delete('/:id_patrimonio', auditar('PATRIMONIO_EXCLUIR', recurso, true), limitadorExclusaoComum, autenticar, protegerCache,
    validarPatrimonio(schemaIdPatrimonio, 'params'), excluirPatrimonio);

router.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    return res.status(500).json({ mensagem: 'Não foi possível concluir a operação. Tente novamente mais tarde.' });
});

export default router;
