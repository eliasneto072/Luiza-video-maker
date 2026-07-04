import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';

/**
 * Repositório de posts do Instagram.
 * Camada de acesso ao banco — apenas queries do Prisma.
 */
export const instagramRepository = {
  create(data: Prisma.InstagramPostCreateInput) {
    return prisma.instagramPost.create({ data });
  },

  /** Lista posts; `onlyActive` filtra os visíveis (site). */
  findMany(onlyActive = false) {
    return prisma.instagramPost.findMany({
      where: onlyActive ? { active: true } : undefined,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
  },

  findById(id: string) {
    return prisma.instagramPost.findUnique({ where: { id } });
  },

  update(id: string, data: Prisma.InstagramPostUpdateInput) {
    return prisma.instagramPost.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.instagramPost.delete({ where: { id } });
  },
};
