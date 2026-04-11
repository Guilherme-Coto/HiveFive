import express, { type Request, type Response, Router } from 'express';

//Imports das rotas
import comunidade_route from './routes/comunidade_route.js'
import utilizador_route from './routes/utilizador_route.js'
import topico_route from './routes/topico_route.js'
import subcomunidade_route from './routes/subcomunidade_route.js'
import evento_route from './routes/evento_route.js'

//Imports do Swagger
import swaggerUi from 'swagger-ui-express';
import { specs } from './lib/swagger.js';

const app = express();

app.use(express.json());
app.use('/utilizador', utilizador_route);
app.use('/comunidade', comunidade_route);
app.use('/subcomunidade', subcomunidade_route)
app.use('/topico', topico_route);
app.use('/evento', evento_route);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs)); //rota do swagger

app.listen(3000, () => console.log("Servidor CRUD Prisma ativo em http://localhost:3000"));