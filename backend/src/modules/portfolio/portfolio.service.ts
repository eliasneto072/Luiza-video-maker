import { portfolioRepository } from './portfolio.repository';
import {
  CreatePortfolioInput,
  UpdatePortfolioInput,
} from './portfolio.schema';
import { storageService } from '../../shared/storage/storage.service';
import { generateSlug } from '../../shared/utils/slug';
import { imageUtils } from '../../shared/utils/image';
import { AppError } from '../../shared/errors/AppError';

/**
 * Serviço de portfólio.
 *
 * Regra de negócio dos trabalhos em destaque: criar, listar, editar,
 * excluir e cuidar da imagem de capa (upload/remoção no R2). Cada
 * trabalho pode ter uma capa (imagem) e/ou um link de vídeo (reel).
 */
export const portfolioService = {
  /** Cria um trabalho, com capa opcional. */
  async create(
    data: CreatePortfolioInput,
    cover?: { buffer: Buffer; mimetype: string },
  ) {
    let coverImage: string | null = null;

    if (cover) {
      coverImage = await this.uploadCover(cover);
    }

    return portfolioRepository.create({
      title: data.title,
      category: data.category,
      videoUrl: data.videoUrl && data.videoUrl.length > 0 ? data.videoUrl : null,
      coverImage,
      order: data.order ?? 0,
      active: data.active ?? true,
    });
  },

  /** Lista todos os trabalhos (painel) ou só os ativos (site). */
  async list(onlyActive = false) {
    return portfolioRepository.findMany(onlyActive);
  },

  /** Detalha um trabalho; falha se não existir. */
  async getById(id: string) {
    const item = await portfolioRepository.findById(id);
    if (!item) {
      throw new AppError('Trabalho não encontrado.', 404);
    }
    return item;
  },

  /** Atualiza um trabalho; opcionalmente troca a capa. */
  async update(
    id: string,
    data: UpdatePortfolioInput,
    cover?: { buffer: Buffer; mimetype: string },
  ) {
    const existing = await this.getById(id);

    const updateData: Record<string, unknown> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.order !== undefined) updateData.order = data.order;
    if (data.active !== undefined) updateData.active = data.active;
    if (data.videoUrl !== undefined) {
      updateData.videoUrl = data.videoUrl.length > 0 ? data.videoUrl : null;
    }

    // Nova capa: sobe a nova e remove a antiga do R2.
    if (cover) {
      updateData.coverImage = await this.uploadCover(cover);
      if (existing.coverImage) {
        await storageService.delete(existing.coverImage).catch(() => {});
      }
    }

    return portfolioRepository.update(id, updateData);
  },

  /** Remove um trabalho e sua capa do R2. */
  async remove(id: string) {
    const item = await this.getById(id);
    if (item.coverImage) {
      await storageService.delete(item.coverImage).catch(() => {});
    }
    await portfolioRepository.delete(id);
  },

  /**
   * Envia a imagem de capa ao R2, gerando uma versão otimizada.
   * Retorna a chave do objeto no storage.
   */
  async uploadCover(cover: { buffer: Buffer; mimetype: string }): Promise<string> {
    if (!cover.mimetype.startsWith('image/')) {
      throw new AppError('A capa deve ser uma imagem.', 400);
    }

    // Reduz para uma capa leve (larga o suficiente para o grid do site).
    const optimized = await imageUtils.generateThumbnail(cover.buffer);
    const key = `portfolio/${generateSlug()}-cover.jpg`;
    await storageService.upload(key, optimized, 'image/jpeg');
    return key;
  },
};
