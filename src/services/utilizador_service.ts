import { prisma } from '../lib/prisma.js';
export const findAllUsers = async () => {
    return await prisma.user.findMany();
};
export const createUser = async (fullName: string, email: string, password: string, avatar: string) => {
    return await prisma.user.create({
        data: { fullName, email, password, avatar }
    });
};