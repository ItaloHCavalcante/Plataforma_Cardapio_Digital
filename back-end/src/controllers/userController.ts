import { Prisma } from '../../generated/prisma';
import { Request, Response } from "express";
import usuarioService, { UsuarioSemSenha } from "../services/userService";
import { getUsuarioProfileService } from "../services/userService";
import { ZodError } from "zod";
import { cadastroRestauranteSchema, createUserSchema, enderecoSchema } from "../validators/userValidator";
import { gerarToken } from "../controllers/jwt";



interface AuthRequest extends Request {
    user?: { id: number };
}

const usuarioController = {
    async createRestaurante(req: Request, res: Response) {
        const dados = cadastroRestauranteSchema.safeParse(req.body);
        if (!dados.success) {
            return res.status(400).json({ message: dados.error.issues[0].message });
        }
        const { restaurante, ...responsavel } = dados.data;
        try {
            const usuario = await usuarioService.criarRestaurante(responsavel, restaurante);
            return res.status(201).json({
                token: gerarToken(usuario),
                restauranteId: usuario.estabelecimentos[0].id,
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                return res.status(409).json({ message: 'Este e-mail já está cadastrado. Entre na conta ou use outro e-mail.' });
            }
            return res.status(500).json({ message: 'Não foi possível cadastrar o restaurante.' });
        }
    },

    async salvarEndereco(req: Request, res: Response) {
        const endereco = enderecoSchema.safeParse(req.body);
        if (!endereco.success) {
            return res.status(400).json({ message: 'Confira cidade, bairro, rua e número.' });
        }
        const salvo = await usuarioService.salvarEndereco(res.locals.user.id, endereco.data);
        return res.json(salvo);
    },

    async createUsuario(req: Request, res: Response) {
        try {
            const { body } = createUserSchema.parse(req);
    
            const novoUsuario: UsuarioSemSenha = await usuarioService.createUsuario(body);
    
            const token = gerarToken(novoUsuario);
            res.status(201).json({
                message: "Usuário criado com sucesso",
                token,
                usuario: novoUsuario
            });
    
        } catch (error) {
            if (error instanceof ZodError) {
                return res.status(400).json({ 
                    message: "Erro de validação.",
                    issues: error.issues 
                });
            }
            if (error instanceof Error) {
                return res.status(400).json({ error: error.message });
            }
            return res.status(500).json("Erro interno no servidor.");
        }
    }
}

export default usuarioController;

export const getUsuarioProfileController = async (req: AuthRequest, res: Response) => {
    try {
        const usuarioId = req.user?.id;

        if (!usuarioId) {
            return res.status(401).json({ message: "Usuário não autenticado" });
        }

        const usuarioProfile = await getUsuarioProfileService(usuarioId);
        res.status(200).json(usuarioProfile);
    }
    catch (error) {
        res.status(404).json({ error: (error as Error).message });
    }
};