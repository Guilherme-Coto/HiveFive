import express, { type Request, type Response, Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from "@prisma/adapter-pg";
import * as dotenv from 'dotenv';

dotenv.config();
const app = express();
const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({adapter });
const userRouter = Router();
app.use(express.json());

app.use('/api', userRouter);
app.listen(3000, () => console.log("Servidor CRUD Prisma ativo em http://localhost:3000"));