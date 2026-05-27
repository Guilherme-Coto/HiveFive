import express, { type Request, type Response, Router } from 'express';
import { connectMongo } from './lib/mongo.js';
import { initCounters } from './lib/counter.js';
//Imports das rotas
import comunidade_route from './routes/comunidade_route.js'
import utilizador_route from './routes/utilizador_route.js'
import login_route from './routes/login_route.js'
import moderador_route from './routes/moderador_route.js'
import criador_route  from './routes/criador_route.js'
import topico_route from './routes/topico_route.js'
import subcomunidade_route from './routes/subcomunidade_route.js'
import evento_route from './routes/evento_route.js'
import comentario_route from './routes/comentario_route.js'
import like_route from './routes/like_route.js'
import salvo_route from './routes/salvo_route.js'
import publicacao_route from './routes/publicacao_route.js'
import notificacao_route from './routes/noticacao_route.js';
import denuncia_route from './routes/denuncia_route.js';
import votacao_route from './routes/votacao_route.js';
import produto_route from './routes/produto_route.js';
import gemini_route from './routes/gemini_route.js';


//Imports do Swagger
import swaggerUi from 'swagger-ui-express';
import { specs } from './lib/swagger.js';
// Parte da segurança global da API
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';


const app = express();

connectMongo(); //conecta à mongodb

//await initCounters(); 
initCounters().catch(console.error);
app.use(express.json());

// 1. Ocultar metadados do servidor e mitigar XSS
app.use(helmet());
// 2. Permitir apenas pedidos de origens confiáveis (ex: o frontend)
app.use(cors({
    origin:['http://localhost:5173'], //corresponde ao endereço de origem do pedido
    methods: ['GET', 'POST', 'PUT', 'DELETE']
}));
// 3. Limitar o número de pedidos para prevenir Força Bruta e DDoS
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // Janela de 15 minutos
    max: 300, // Limite de 300 pedidos por IP
    message: { error: "Demasiados pedidos a partir deste IP, tente novamente mais tarde." }
});

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(limiter);

app.use("/uploads", express.static("uploads"));
app.use('/utilizador', utilizador_route);
app.use('/login', login_route);
app.use('/moderador', moderador_route);
app.use('/criador', criador_route);
app.use('/comunidade', comunidade_route);
app.use('/subcomunidade', subcomunidade_route);
app.use('/topico', topico_route);
app.use('/evento', evento_route);
app.use('/comentario', comentario_route);
app.use('/publicacao', publicacao_route);
app.use('/like', like_route);
app.use('/salvos', salvo_route);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs)); //rota do swagger
app.use('/notificacao', notificacao_route);
app.use('/denuncia', denuncia_route);
app.use('/votacao', votacao_route);
app.use('/produto', produto_route);
app.use('/gemini', gemini_route);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor ativo em http://localhost:${PORT}`);
});
export default app;