import express, { type Request, type Response, Router } from 'express';
import { connectMongo } from './lib/mongo.js';

//Imports das rotas
import comunidade_route from './routes/comunidade_route.js'
import utilizador_route from './routes/utilizador_route.js'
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
import membro_route from './routes/membro_route.js';

//Imports do Swagger
import swaggerUi from 'swagger-ui-express';
import { specs } from './lib/swagger.js';

const app = express();

connectMongo(); //conecta à mongodb

app.use(express.json());

app.use('/utilizador', utilizador_route);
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
app.use('/membro', membro_route)

app.listen(3000, () => console.log("Servidor CRUD Prisma ativo em http://localhost:3000"));