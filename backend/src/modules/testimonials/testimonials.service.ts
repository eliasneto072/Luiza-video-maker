import { testimonialsRepository } from './testimonials.repository';
import {
  CreateTestimonialInput,
  UpdateTestimonialInput,
} from './testimonials.schema';
import { AppError } from '../../shared/errors/AppError';

/**
 * Serviço de depoimentos.
 * Regra de negócio: criar, listar, editar e excluir depoimentos.
 */
export const testimonialsService = {
  async create(data: CreateTestimonialInput) {
    return testimonialsRepository.create({
      author: data.author,
      role: data.role && data.role.length > 0 ? data.role : null,
      content: data.content,
      order: data.order ?? 0,
      active: data.active ?? true,
    });
  },

  async list(onlyActive = false) {
    return testimonialsRepository.findMany(onlyActive);
  },

  async getById(id: string) {
    const item = await testimonialsRepository.findById(id);
    if (!item) {
      throw new AppError('Depoimento não encontrado.', 404);
    }
    return item;
  },

  async update(id: string, data: UpdateTestimonialInput) {
    await this.getById(id);

    const updateData: Record<string, unknown> = {};
    if (data.author !== undefined) updateData.author = data.author;
    if (data.content !== undefined) updateData.content = data.content;
    if (data.order !== undefined) updateData.order = data.order;
    if (data.active !== undefined) updateData.active = data.active;
    if (data.role !== undefined) {
      updateData.role = data.role.length > 0 ? data.role : null;
    }

    return testimonialsRepository.update(id, updateData);
  },

  async remove(id: string) {
    await this.getById(id);
    await testimonialsRepository.delete(id);
  },
};
