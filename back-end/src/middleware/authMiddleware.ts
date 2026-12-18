import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import type { Role } from '../../generated/prisma';
import prisma from '../db/prisma';

export type Principal = { id: number; role: Role };

export const authMiddleware: RequestHandler = async (req, res, next) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.sendStatus(500);
    const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return res.sendStatus(401);
    let id: number;
    try {
        const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
        if (typeof payload === 'string' || !Number.isInteger(payload.usuarioId) || !payload.role) {
            return res.sendStatus(401);
        }
        id = payload.usuarioId;
    } catch {
        return res.sendStatus(401);
    }
    const user = await prisma.usuario.findUnique({ where: { id }, select: { id: true, role: true } });
    if (!user) return res.sendStatus(401);
    Object.assign(req, { user });
    res.locals.user = user;
    next();
};

export function permitir(...roles: Role[]): RequestHandler {
    return (_req, res, next) => {
        if (!roles.includes(res.locals.user?.role)) return res.sendStatus(403);
        next();
    };
}

export function escopo(user: Principal) {
    return user.role === 'ROLE_RESTAURANTE' ? { usuarioId: user.id } : {};
}
