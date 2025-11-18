import { Router } from "express";
import { CompanyController } from "../controllers/company.controller";
import { authenticate } from "../middlewares/authenticate";
import {
  requireCompanyMembership,
  requireRole,
} from "../middlewares/authorization";
import { Role } from "@prisma/client";

const router = Router();
const companyController = new CompanyController();

router.use(authenticate);

/**
 * @swagger
 * /company:
 *   post:
 *     summary: Criar nova empresa
 *     description: Cria uma nova empresa e o usuário automaticamente se torna OWNER. A empresa criada é selecionada como ativa.
 *     tags: [Companies]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: Minha Empresa
 *               logo:
 *                 type: string
 *                 format: uri
 *                 example: https://example.com/logo.png
 *     responses:
 *       201:
 *         description: Empresa criada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     company:
 *                       $ref: '#/components/schemas/Company'
 *                     membership:
 *                       $ref: '#/components/schemas/Membership'
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Não autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/", companyController.createCompany.bind(companyController));

/**
 * @swagger
 * /companies:
 *   get:
 *     summary: Listar empresas do usuário
 *     description: Retorna todas as empresas que o usuário é membro, com paginação.
 *     tags: [Companies]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *         description: Número da página
 *       - in: query
 *         name: perPage
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *           maximum: 100
 *         description: Itens por página
 *     responses:
 *       200:
 *         description: Lista de empresas com paginação
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     companies:
 *                       type: array
 *                       items:
 *                         allOf:
 *                           - $ref: '#/components/schemas/Company'
 *                           - type: object
 *                             properties:
 *                               membership:
 *                                 type: object
 *                                 properties:
 *                                   role:
 *                                     type: string
 *                                     enum: [OWNER, ADMIN, MEMBER]
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         perPage:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *       401:
 *         description: Não autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/", companyController.listCompanies.bind(companyController));

/**
 * @swagger
 * /company/{id}/select:
 *   post:
 *     summary: Selecionar empresa ativa
 *     description: Define qual empresa é a empresa ativa do usuário. Todas as operações subsequentes serão no contexto desta empresa.
 *     tags: [Companies]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID da empresa
 *         example: cmi2ytrzv0004v2easbxfkrpl
 *     responses:
 *       200:
 *         description: Empresa selecionada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       403:
 *         description: Usuário não é membro desta empresa
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Empresa não encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/:id/select",
  companyController.selectCompany.bind(companyController),
);

/**
 * @swagger
 * /company/{id}:
 *   get:
 *     summary: Obter detalhes da empresa
 *     description: Retorna informações completas da empresa incluindo todos os membros e seus respectivos papéis.
 *     tags: [Companies]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID da empresa
 *         example: cmi2ytrzv0004v2easbxfkrpl
 *     responses:
 *       200:
 *         description: Detalhes da empresa
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     company:
 *                       allOf:
 *                         - $ref: '#/components/schemas/Company'
 *                         - type: object
 *                           properties:
 *                             memberships:
 *                               type: array
 *                               items:
 *                                 $ref: '#/components/schemas/Membership'
 *       403:
 *         description: Usuário não é membro desta empresa
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Empresa não encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/:id",
  requireCompanyMembership(),
  companyController.getCompanyDetails.bind(companyController),
);

/**
 * @swagger
 * /company/{id}/invite:
 *   post:
 *     summary: Convidar usuário para empresa
 *     description: Envia um convite por email para um usuário se juntar à empresa. Apenas OWNER e ADMIN podem convidar membros. O token expira em 7 dias.
 *     tags: [Members]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID da empresa
 *         example: cmi2ytrzv0004v2easbxfkrpl
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: newuser@example.com
 *                 description: Email do usuário a ser convidado
 *               role:
 *                 type: string
 *                 enum: [MEMBER, ADMIN, OWNER]
 *                 default: MEMBER
 *                 example: MEMBER
 *                 description: Papel do usuário na empresa
 *     responses:
 *       201:
 *         description: Convite criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     invite:
 *                       $ref: '#/components/schemas/Invite'
 *       403:
 *         description: Permissões insuficientes (apenas OWNER/ADMIN)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Usuário já é membro da empresa
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/:id/invite",
  requireCompanyMembership(),
  requireRole([Role.OWNER, Role.ADMIN]),
  companyController.inviteUser.bind(companyController),
);

/**
 * @swagger
 * /company/{id}/member/{membershipId}:
 *   delete:
 *     summary: Remover membro da empresa
 *     description: |
 *       Remove um membro da empresa. Regras de autorização:
 *       - Apenas OWNER e ADMIN podem remover membros
 *       - ADMIN não pode remover OWNER
 *       - OWNER não pode se auto-remover se for o único OWNER
 *     tags: [Members]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID da empresa
 *         example: cmi2ytrzv0004v2easbxfkrpl
 *       - in: path
 *         name: membershipId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do membership a ser removido
 *         example: cmi2yts010006v2ea1234abcd
 *     responses:
 *       200:
 *         description: Membro removido com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Member removed successfully
 *       403:
 *         description: Permissões insuficientes ou violação de regra de negócio
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Membro não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  "/:id/member/:membershipId",
  requireCompanyMembership(),
  requireRole([Role.OWNER, Role.ADMIN]),
  companyController.removeMember.bind(companyController),
);

export default router;
