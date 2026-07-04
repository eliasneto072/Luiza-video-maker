import { Request, Response } from 'express';
import { instagramService } from './instagram.service';
import {
  createInstagramPostSchema,
  updateInstagramPostSchema,
} from './instagram.schema';
import { storageService } from '../../shared/storage/storage.service';
import { httpResponse } from '../../shared/http/httpResponse';

/**
 * Controller de posts do Instagram.
 *
 * Criação e edição aceitam upload de capa (multipart, campo "cover"). A
 * listagem enriquece cada post com a URL temporária da capa para exibição.
 */

/** Adiciona a URL de visualização da capa a um post. */
async function withCoverUrl<T extends { coverImage: string | null }>(item: T) {
  const coverUrl = item.coverImage
    ? await storageService.getViewUrl(item.coverImage)
    : null;
  return { ...item, coverUrl };
}

export const instagramController = {
  /** POST /api/instagram — cria um post (capa obrigatória). */
  async create(req: Request, res: Response) {
    const data = createInstagramPostSchema.parse(req.body);
    const cover = req.file
      ? { buffer: req.file.buffer, mimetype: req.file.mimetype }
      : undefined;
    const item = await instagramService.create(data, cover);
    return httpResponse.created(res, await withCoverUrl(item), 'Post adicionado.');
  },

  /**
   * GET /api/instagram — lista posts.
   * Query `?active=true` retorna só os visíveis (usado pelo site).
   */
  async list(req: Request, res: Response) {
    const onlyActive = req.query.active === 'true';
    const items = await instagramService.list(onlyActive);
    const withUrls = await Promise.all(items.map(withCoverUrl));
    return httpResponse.ok(res, withUrls);
  },

  /** GET /api/instagram/:id — detalha um post. */
  async getById(req: Request, res: Response) {
    const item = await instagramService.getById(req.params.id);
    return httpResponse.ok(res, await withCoverUrl(item));
  },

  /** PATCH /api/instagram/:id — edita (capa opcional). */
  async update(req: Request, res: Response) {
    const data = updateInstagramPostSchema.parse(req.body);
    const cover = req.file
      ? { buffer: req.file.buffer, mimetype: req.file.mimetype }
      : undefined;
    const item = await instagramService.update(req.params.id, data, cover);
    return httpResponse.ok(res, await withCoverUrl(item), 'Post atualizado.');
  },

  /** DELETE /api/instagram/:id — remove um post. */
  async remove(req: Request, res: Response) {
    await instagramService.remove(req.params.id);
    return httpResponse.noContent(res);
  },
};
