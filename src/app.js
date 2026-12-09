import 'dotenv/config';
import Express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { LoggerHTTP } from './middlewares/LoggerHTTP.js';

import pageRoutes from './routes/pageRoutes.js';
import authRoutes from './routes/authRoutes.js';
import usuarioRoutes from './routes/usuarioRoutes.js';
import categoriaRoutes from './routes/categoriaRoutes.js';
import adminUsuarioRoutes from './routes/adminUsuarioRoutes.js';
import adminCategoriaRoutes from './routes/adminCategoriaRoutes.js';
import contasRoutes from './routes/contasFinanceirasRoutes.js';
import adminContas from './routes/adminContasFinanceirasRoutes.js';
import transacoesRoutes from './routes/transacoesRoutes.js';
import adminTransacoesRoutes from './routes/adminTransacoesRoutes.js';
import metasRoutes from './routes/metasRoutes.js';
import adminMetasRoutes from './routes/adminMetasRoutes.js';
import orcamentosRoutes from './routes/orcamentosRoutes.js';
import adminOrcamentosRoutes from './routes/adminOrcamentosRoutes.js';
import agendaRoutes from './routes/agendaRoutes.js';
import patrimonioRoutes from './routes/patrimonioRoutes.js';


// Array com as CORS local
let origemAutorizada = [];
if (process.env.ORIGEM_AUTORIZADA) {
    origemAutorizada = process.env.ORIGEM_AUTORIZADA.split(',').map(origin => origin.trim());
}

// __dirname não existe nativamente em ES Modules, então recriamos aqui.
// Isso garante que o Express.static funcione independente de onde o
// comando "node" é executado (importante no Render, onde o start command
// roda a partir da raiz do repositório).
const __dirname = fileURLToPath(new URL('./rf-002-Login/', import.meta.url));

const app = Express()
// Autoriza o acesso por proxy, necessario para funcionar no render
app.set('trust proxy', 1)
app.use(LoggerHTTP);
app.use(cors({ origin: origemAutorizada, credentials: true }));
app.use(Express.json())
app.use(cookieParser());
const swaggerSpec = JSON.parse(
    readFileSync(new URL('../docs/api/swagger.json', import.meta.url))
);

//Rota da API SWAGGER UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customfavIcon: '/CashLand%20emerald%20C%20icon.png',
    swaggerOptions: {
        defaultModelsExpandDepth: -1
    }
}));

// Arquivos estaticos do RF-FINAL02
app.use('/rf-final02', Express.static(
    fileURLToPath(new URL('./rf-final02/', import.meta.url))
));

app.use('/', pageRoutes);

app.use(Express.static(path.join(__dirname, 'public')));
app.use(Express.static(path.join(__dirname, '../rf-003-Cadastro_usuario/public')));
app.use(Express.static(path.join(__dirname, '../rf-009-Dashboard/public')));
app.use('/rf-final01', Express.static(path.join(__dirname, '../rf-final01')));
app.use(Express.static(path.join(__dirname, '../img')));

app.use('/', authRoutes);
app.use('/usuario', usuarioRoutes);
app.use('/usuario', categoriaRoutes);
app.use('/usuario', contasRoutes);
app.use('/usuario', transacoesRoutes);
app.use('/usuario', metasRoutes)
app.use('/usuario', orcamentosRoutes);
app.use('/admin', adminUsuarioRoutes);
app.use('/admin', adminCategoriaRoutes);
app.use('/admin', adminContas);
app.use('/admin', adminTransacoesRoutes);
app.use('/admin', adminMetasRoutes);
app.use('/admin', adminOrcamentosRoutes);
app.use('/api/agenda', agendaRoutes);
app.use('/api/patrimonio', patrimonioRoutes);


// IMPORTANTE: Ultima rota do sistema para redirecionar em caso de rota não existir
app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'public/tela_erro_404.html'));
});

export default app;
