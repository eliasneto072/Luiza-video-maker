import { Request, Response } from 'express';
import { testimonialsService } from './testimonials.service';
import {
  createTestimonialSchema,
  updateTestimonialSchema,
} from './testimonials.schema';
import { httpResponse } from '../../shared/http/httpResponse';

/**
 * Controller de depoimentos.
 * Valida a entrada, delega ao service e devolve respostas padronizadas.
 */
export const testimonialsController = {
  /** POST /api/testimonials — cria um depoimento. */
  async create(req: Request, res: Response) {
    const data = createTestimonialSchema.parse(req.body);
    const item = await testimonialsService.create(data);
    return httpResponse.created(res, item, 'Depoimento adicionado.');
  },

  /**
   * GET /api/testimonials — lista depoimentos.
   * Query `?active=true` retorna só os visíveis (usado pelo site).
   */
  async list(req: Request, res: Response) {
    const onlyActive = req.query.active === 'true';
    const items = await testimonialsService.list(onlyActive);
    return httpResponse.ok(res, items);
  },

  /** GET /api/testimonials/:id — detalha um depoimento. */
  async getById(req: Request, res: Response) {
    const item = await testimonialsService.getById(req.params.id);
    return httpResponse.ok(res, item);
  },

  /** PATCH /api/testimonials/:id — edita um depoimento. */
  async update(req: Request, res: Response) {
    const data = updateTestimonialSchema.parse(req.body);
    const item = await testimonialsService.update(req.params.id, data);
    return httpResponse.ok(res, item, 'Depoimento atualizado.');
  },

  /** DELETE /api/testimonials/:id — remove um depoimento. */
  async remove(req: Request, res: Response) {
    await testimonialsService.remove(req.params.id);
    return httpResponse.noContent(res);
  },
};
