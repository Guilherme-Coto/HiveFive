import { PrismaClient } from '@prisma/client';
import { PrismaPg } from "@prisma/adapter-pg";
import dotenv from 'dotenv';
import mongoose from 'mongoose'; //o mongose é usado para o mongo

dotenv.config();

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
});

export const prisma = new PrismaClient({adapter });

//faz a conexão ao mongo
export const connectMongo = async () => {
    try {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGO_DATABASE_URL as string);
            console.log("Conexão ao MongoDB feita com sucesso.");
        }
    } catch (error) {
        console.error("Erro ao conectar ao MongoDB:", error);
    }
};

connectMongo();
