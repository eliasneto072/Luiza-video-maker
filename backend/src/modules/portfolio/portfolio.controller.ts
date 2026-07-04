import { Request, Response } from 'express';
import { portfolioService } from './portfolio.service';
import {
  createPortfolioSchema,
  updatePortfolioSchema,
} from './portfolio.schema';
import { storageService } from '../../shared/storage/storage.service';
import { httpResponse } from '../../shared/http/httpResponse';

/**
 * Controller de portfólio.
 *
 * A criação e a edição aceitam upload opcional de capa (multipart, campo
 * "cover"). A listagem enriquece cada item com uma URL temporária da
 * capa, quando houver, para exibição no site e no painel.
 */

/** Adiciona a URL de visualização da capa a um item (se tiver capa). */
async function withCoverUrl<T extends { coverImage: string | null }>(item: T) {
  const coverUrl = item.coverImage
    ? await storageService.getViewUrl(item.coverImage)
    : null;
  return { ...item, coverUrl };
}

export const portfolioController = {
  /** POST /api/portfolio — cria um trabalho (capa opcional). */
  async create(req: Request, res: Response) {
    const data = createPortfolioSchema.parse(req.body);
    const cover = req.file
      ? { buffer: req.file.buffer, mimetype: req.file.mimetype }
      : undefined;
    const item = await portfolioService.create(data, cover);
    return httpResponse.created(
      res,
      await withCoverUrl(item),
      'Trabalho adicionado.',
    );
  },

  /**
   * GET /api/portfolio — lista trabalhos.
   * Query `?active=true` retorna só os visíveis (usado pelo site).
   */
  async list(req: Request, res: Response) {
    const onlyActive = req.query.active === 'true';
    const items = await portfolioService.list(onlyActive);
    const withUrls = await Promise.all(items.map(withCoverUrl));
    return httpResponse.ok(res, withUrls);
  },

  /** GET /api/portfolio/:id — detalha um trabalho. */
  async getById(req: Request, res: Response) {
    const item = await portfolioService.getById(req.params.id);
    return httpResponse.ok(res, await withCoverUrl(item));
  },

  /** PATCH /api/portfolio/:id — edita (capa opcional). */
  async update(req: Request, res: Response) {
    const data = updatePortfolioSchema.parse(req.body);
    const cover = req.file
      ? { buffer: req.file.buffer, mimetype: req.file.mimetype }
      : undefined;
    const item = await portfolioService.update(req.params.id, data, cover);
    return httpResponse.ok(res, await withCoverUrl(item), 'Trabalho atualizado.');
  },

  /** DELETE /api/portfolio/:id — remove um trabalho. */
  async remove(req: Request, res: Response) {
    await portfolioService.remove(req.params.id);
    return httpResponse.noContent(res);
  },
};
