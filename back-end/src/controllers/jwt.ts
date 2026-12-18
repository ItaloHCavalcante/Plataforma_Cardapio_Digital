import jwt from 'jsonwebtoken';
import type { Usuario } from '../../generated/prisma';

export function gerarToken({ id, email, role }: Pick<Usuario, 'id' | 'email' | 'role'>) {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET não definido.');
    return jwt.sign({ usuarioId: id, email, role }, secret, { expiresIn: '8h' });
}
