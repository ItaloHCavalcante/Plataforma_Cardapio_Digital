import { Router } from "express";
import usuarioController, { getUsuarioProfileController } from "../controllers/userController";
import { authMiddleware, permitir } from "../middleware/authMiddleware";

console.log("--- [userRoute.ts] Arquivo de rotas de usuário foi carregado! ---");

const userRoute = Router();

/**
 * @swagger
 * tags:
 *   - name: Usuarios
 *     description: Gerenciamento de usuários
 */

/**
 * @swagger
 * /usuarios:
 *   post:
 *     summary: Cria um novo usuário
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - email
 *               - senha
 *             properties:
 *               endereco:
 *                 $ref: '#/components/schemas/Endereco'
 *               nome:
 *                 type: string
 *               email:
 *                 type: string
 *               senha:
 *                 type: string
 *     responses:
 *       201:
 *         description: Usuário criado
 */

/**
 * @swagger
 * /usuarios/profile:
 *   get:
 *     summary: Retorna o perfil do usuário logado
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil do usuário
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 */

userRoute.post("/", usuarioController.createUsuario);
userRoute.post("/restaurante", usuarioController.createRestaurante);

userRoute.get("/profile", authMiddleware, getUsuarioProfileController);

/**
 * @swagger
 * /usuarios/profile/endereco:
 *   put:
 *     summary: Salva o endereço do cliente autenticado
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Endereco'
 *     responses:
 *       200:
 *         description: Endereço salvo
 *       400:
 *         description: Endereço incompleto ou inválido
 *       403:
 *         description: Apenas clientes podem salvar endereços
 */
userRoute.put('/profile/endereco', authMiddleware, permitir('ROLE_CLIENTE'), usuarioController.salvarEndereco);

export default userRoute;
