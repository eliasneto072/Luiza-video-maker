import { Router } from 'express';
import { instagramController } from './instagram.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { upload } from '../../middlewares/upload.middleware';
import { asyncHandler } from '../../shared/http/asyncHandler';

/**
 * Rotas de posts do Instagram (destaques selecionados).
 *
 * Pública:
 *   GET    /api/instagram            lista (site: ?active=true)
 *
 * Privadas (painel — exigem token):
 *   POST   /api/instagram            cria (capa obrigatória, campo "cover")
 *   GET    /api/instagram/:id        detalhe
 *   PATCH  /api/instagram/:id        edita (capa opcional)
 *   DELETE /api/instagram/:id        remove
 */
const instagramRoutes = Router();

// Pública — o site lê os posts ativos.
instagramRoutes.get('/', asyncHandler(instagramController.list));

// Privadas
instagramRoutes.use(authMiddleware);

instagramRoutes.post(
  '/',
  upload.single('cover'),
  asyncHandler(instagramController.create),
);
instagramRoutes.get('/:id', asyncHandler(instagramController.getById));
instagramRoutes.patch(
  '/:id',
  upload.single('cover'),
  asyncHandler(instagramController.update),
);
instagramRoutes.delete('/:id', asyncHandler(instagramController.remove));

export { instagramRoutes };
