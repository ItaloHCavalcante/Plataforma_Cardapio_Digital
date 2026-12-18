import prisma from '../db/prisma';
import bcrypt from 'bcryptjs';
import { gerarToken } from '../controllers/jwt';

export const loginService = async (credentials: any) => {
    const { email, senha} = credentials;

    const user = await prisma.usuario.findUnique({
        where: { email},
    });

    if (!user) {
        throw new Error("Usuário não encontrado");
    }

    const isPasswordValid = await bcrypt.compare(senha, user.senha);

    if (!isPasswordValid) {
        throw new Error('Senha incorreta');
    }

    return { token: gerarToken(user) };
};
