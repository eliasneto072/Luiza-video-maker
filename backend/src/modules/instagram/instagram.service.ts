import { instagramRepository } from './instagram.repository';
import {
  CreateInstagramPostInput,
  UpdateInstagramPostInput,
} from './instagram.schema';
import { storageService } from '../../shared/storage/storage.service';
import { generateSlug } from '../../shared/utils/slug';
import { imageUtils } from '../../shared/utils/image';
import { AppError } from '../../shared/errors/AppError';

/**
 * Serviço de posts do Instagram.
 *
 * Cada post tem uma imagem de capa (obrigatória) que a Luiza envia. A
 * capa é otimizada e guardada no R2; a listagem devolve uma URL temporária
 * para exibição. Assim o site mostra os posts reais sem depender da API
 * da Meta.
 */
export const instagramService = {
  /** Cria um post; exige capa. */
  async create(
    data: CreateInstagramPostInput,
    cover?: { buffer: Buffer; mimetype: string },
  ) {
    if (!cover) {
      throw new AppError('A imagem de capa é obrigatória.', 400);
    }
    const coverImage = await this.uploadCover(cover);

    return instagramRepository.create({
      postUrl: data.postUrl,
      caption: data.caption && data.caption.length > 0 ? data.caption : null,
      likes: data.likes && data.likes.length > 0 ? data.likes : null,
      coverImage,
      order: data.order ?? 0,
      active: data.active ?? true,
    });
  },

  /** Lista posts (painel) ou só ativos (site). */
  async list(onlyActive = false) {
    return instagramRepository.findMany(onlyActive);
  },

  async getById(id: string) {
    const item = await instagramRepository.findById(id);
    if (!item) {
      throw new AppError('Post não encontrado.', 404);
    }
    return item;
  },

  /** Atualiza um post; troca a capa se enviada. */
  async update(
    id: string,
    data: UpdateInstagramPostInput,
    cover?: { buffer: Buffer; mimetype: string },
  ) {
    const existing = await this.getById(id);

    const updateData: Record<string, unknown> = {};
    if (data.postUrl !== undefined) updateData.postUrl = data.postUrl;
    if (data.order !== undefined) updateData.order = data.order;
    if (data.active !== undefined) updateData.active = data.active;
    if (data.caption !== undefined) {
      updateData.caption = data.caption.length > 0 ? data.caption : null;
    }
    if (data.likes !== undefined) {
      updateData.likes = data.likes.length > 0 ? data.likes : null;
    }

    if (cover) {
      updateData.coverImage = await this.uploadCover(cover);
      if (existing.coverImage) {
        await storageService.delete(existing.coverImage).catch(() => {});
      }
    }

    return instagramRepository.update(id, updateData);
  },

  /** Remove um post e sua capa do R2. */
  async remove(id: string) {
    const item = await this.getById(id);
    if (item.coverImage) {
      await storageService.delete(item.coverImage).catch(() => {});
    }
    await instagramRepository.delete(id);
  },

  /** Otimiza e envia a capa ao R2; retorna a chave do objeto. */
  async uploadCover(cover: { buffer: Buffer; mimetype: string }): Promise<string> {
    if (!cover.mimetype.startsWith('image/')) {
      throw new AppError('A capa deve ser uma imagem.', 400);
    }
    const optimized = await imageUtils.generateThumbnail(cover.buffer);
    const key = `instagram/${generateSlug()}-cover.jpg`;
    await storageService.upload(key, optimized, 'image/jpeg');
    return key;
  },
};
