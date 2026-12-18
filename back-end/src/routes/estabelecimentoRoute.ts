import { Router } from 'express';
import { EstabelecimentoController } from '../controllers/estabelecimentoController';
import { authMiddleware, permitir } from '../middleware/authMiddleware';

console.log("--- [estabelecimentoRoute.ts] Arquivo de rotas de estabelecimento foi carregado! ---"); 

const router = Router();
const estabelecimentoController = new EstabelecimentoController();

/**
 * @swagger
 * tags:
 *   - name: Estabelecimentos
 *     description: Gestão de restaurantes
 */

/**
 * @swagger
 * /estabelecimentos:
 *   get:
 *     summary: Lista todos os estabelecimentos ativos
 *     tags: [Estabelecimentos]
 *     responses:
 *       200:
 *         description: Lista de estabelecimentos
 */

/**
 * @swagger
 * /estabelecimentos:
 *   post:
 *     summary: Cria um novo estabelecimento (Autenticado)
 *     tags: [Estabelecimentos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Estabelecimento'
 *     responses:
 *       201:
 *         description: Estabelecimento criado
 */

/**
 * @swagger
 * /estabelecimentos/{id}:
 *   get:
 *     summary: Busca estabelecimento por ID
 *     tags: [Estabelecimentos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Estabelecimento encontrado
 */

/**
 * @swagger
 * /estabelecimentos/{id}:
 *   put:
 *     summary: Atualiza um estabelecimento (Autenticado)
 *     tags: [Estabelecimentos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Estabelecimento'
 *     responses:
 *       200:
 *         description: Estabelecimento atualizado
 */

/**
 * @swagger
 * /estabelecimentos/{id}:
 *   delete:
 *     summary: Desativa um estabelecimento (Autenticado)
 *     tags: [Estabelecimentos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Estabelecimento desativado
 */

router.get('/', authMiddleware, estabelecimentoController.findAll);
router.get('/:id', authMiddleware, estabelecimentoController.findById);
router.post('/', authMiddleware, permitir('ROLE_RESTAURANTE'), estabelecimentoController.create);
router.put('/:id', authMiddleware, permitir('ROLE_RESTAURANTE'), estabelecimentoController.update);
router.delete('/:id', authMiddleware, permitir('ROLE_RESTAURANTE', 'ROLE_ADMIN'), estabelecimentoController.deactivate);

export default router;
