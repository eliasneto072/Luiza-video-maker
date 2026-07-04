import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';

/**
 * Repositório de depoimentos.
 * Camada de acesso ao banco — apenas queries do Prisma.
 */
export const testimonialsRepository = {
  create(data: Prisma.TestimonialCreateInput) {
    return prisma.testimonial.create({ data });
  },

  /** Lista depoimentos; `onlyActive` filtra os visíveis (site). */
  findMany(onlyActive = false) {
    return prisma.testimonial.findMany({
      where: onlyActive ? { active: true } : undefined,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
  },

  findById(id: string) {
    return prisma.testimonial.findUnique({ where: { id } });
  },

  update(id: string, data: Prisma.TestimonialUpdateInput) {
    return prisma.testimonial.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.testimonial.delete({ where: { id } });
  },
};
