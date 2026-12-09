import { Router } from 'express';
import { auditar } from '../middlewares/AuditoriaRota.js';
import { autenticar } from '../middlewares/Autenticacao.js';
import { limitadorCriacao, limitadorListagemComum, limitadorEdicaoComum, limitadorExclusaoComum } from '../middlewares/RateLimit.js';
import { validarAgenda, schemaIdAgenda, schemaCriarAgenda, schemaEditarAgenda, schemaListarAgenda } from '../validacoes/agenda.js';
import { criarAgenda, listarAgenda, detalharAgenda, editarAgenda, excluirAgenda } from '../controllers/agendaController.js';

const router = Router();
const recurso = req => req.agendaValidada?.params?.id_agenda ?? null;
const protegerCache = (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); };

router.post('/', auditar('AGENDA_CRIAR', recurso, true), limitadorCriacao, autenticar, protegerCache,
    validarAgenda(schemaCriarAgenda, 'body'), criarAgenda);
router.get('/', auditar('AGENDA_LISTAR'), limitadorListagemComum, autenticar, protegerCache,
    validarAgenda(schemaListarAgenda, 'query'), listarAgenda);
router.get('/:id_agenda', auditar('AGENDA_DETALHAR', recurso), limitadorListagemComum, autenticar, protegerCache,
    validarAgenda(schemaIdAgenda, 'params'), detalharAgenda);
router.patch('/:id_agenda', auditar('AGENDA_EDITAR', recurso, true), limitadorEdicaoComum, autenticar, protegerCache,
    validarAgenda(schemaIdAgenda, 'params'), validarAgenda(schemaEditarAgenda, 'body'), editarAgenda);
router.delete('/:id_agenda', auditar('AGENDA_EXCLUIR', recurso, true), limitadorExclusaoComum, autenticar, protegerCache,
    validarAgenda(schemaIdAgenda, 'params'), excluirAgenda);

router.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    return res.status(500).json({ mensagem: 'Não foi possível concluir a operação. Tente novamente mais tarde.' });
});

export default router;
