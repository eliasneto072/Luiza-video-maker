import { Router } from 'express';
import { testimonialsController } from './testimonials.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../shared/http/asyncHandler';

/**
 * Rotas de depoimentos.
 *
 * Pública:
 *   GET    /api/testimonials         lista (site: ?active=true)
 *
 * Privadas (painel — exigem token):
 *   POST   /api/testimonials         cria
 *   GET    /api/testimonials/:id     detalhe
 *   PATCH  /api/testimonials/:id     edita
 *   DELETE /api/testimonials/:id     remove
 */
const testimonialsRoutes = Router();

// Pública — o site lê os depoimentos ativos.
testimonialsRoutes.get('/', asyncHandler(testimonialsController.list));

// Privadas
testimonialsRoutes.use(authMiddleware);

testimonialsRoutes.post('/', asyncHandler(testimonialsController.create));
testimonialsRoutes.get('/:id', asyncHandler(testimonialsController.getById));
testimonialsRoutes.patch('/:id', asyncHandler(testimonialsController.update));
testimonialsRoutes.delete('/:id', asyncHandler(testimonialsController.remove));

export { testimonialsRoutes };
