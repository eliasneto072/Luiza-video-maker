import { Router } from 'express';
import { portfolioController } from './portfolio.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { upload } from '../../middlewares/upload.middleware';
import { asyncHandler } from '../../shared/http/asyncHandler';

/**
 * Rotas de portfólio (trabalhos em destaque).
 *
 * Pública:
 *   GET    /api/portfolio            lista trabalhos (site: ?active=true)
 *
 * Privadas (painel — exigem token):
 *   POST   /api/portfolio            cria (capa opcional, campo "cover")
 *   GET    /api/portfolio/:id        detalhe
 *   PATCH  /api/portfolio/:id        edita (capa opcional)
 *   DELETE /api/portfolio/:id        remove
 */
const portfolioRoutes = Router();

// Pública — o site lê os trabalhos ativos.
portfolioRoutes.get('/', asyncHandler(portfolioController.list));

// Privadas — a partir daqui exige autenticação.
portfolioRoutes.use(authMiddleware);

portfolioRoutes.post(
  '/',
  upload.single('cover'),
  asyncHandler(portfolioController.create),
);
portfolioRoutes.get('/:id', asyncHandler(portfolioController.getById));
portfolioRoutes.patch(
  '/:id',
  upload.single('cover'),
  asyncHandler(portfolioController.update),
);
portfolioRoutes.delete('/:id', asyncHandler(portfolioController.remove));

export { portfolioRoutes };
