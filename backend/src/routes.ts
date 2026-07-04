import { Router } from 'express';
import { authRoutes } from './modules/auth/auth.routes';
import { messagesRoutes } from './modules/messages/messages.routes';
import { galleriesRoutes } from './modules/galleries/galleries.routes';
import { galleriesPublicRoutes } from './modules/galleries/galleries.public.routes';
import { maintenanceRoutes } from './modules/maintenance/maintenance.routes';
import { portfolioRoutes } from './modules/portfolio/portfolio.routes';
import { testimonialsRoutes } from './modules/testimonials/testimonials.routes';
import { instagramRoutes } from './modules/instagram/instagram.routes';

/**
 * Agregador central de rotas.
 *
 * Reúne as rotas de todos os módulos sob o prefixo `/api`.
 *
 * As galerias têm dois conjuntos de rotas:
 *   /galleries → gestão pela Luiza (privado)
 *   /g         → acesso do cliente por link + senha (público)
 *
 * Portfólio e depoimentos têm leitura pública (consumida pelo site) e
 * escrita privada (gerida no painel).
 *
 * /maintenance → tarefas de sistema acionadas por cron (protegidas por
 * segredo próprio).
 */
const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/messages', messagesRoutes);
routes.use('/galleries', galleriesRoutes);
routes.use('/g', galleriesPublicRoutes);
routes.use('/portfolio', portfolioRoutes);
routes.use('/testimonials', testimonialsRoutes);
routes.use('/instagram', instagramRoutes);
routes.use('/maintenance', maintenanceRoutes);

export { routes };
