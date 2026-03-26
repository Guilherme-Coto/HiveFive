import express, { type Request, type Response, Router } from 'express';
import comunidade_route from './routes/comunidade_route.js'
import utilizador_route from './routes/utilizador_route.js'

const app = express();

app.use(express.json());
app.use('/utilizador', utilizador_route);
app.use('/comunidade', comunidade_route);
app.listen(3000, () => console.log("Servidor CRUD Prisma ativo em http://localhost:3000"));