import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';

/**
 * Repositório de portfólio.
 *
 * Camada de acesso ao banco — apenas queries do Prisma, sem regra de
 * negócio.
 */
export const portfolioRepository = {
  /** Cria um trabalho. */
  create(data: Prisma.PortfolioCreateInput) {
    return prisma.portfolio.create({ data });
  },

  /**
   * Lista trabalhos. Por padrão, ordenados por `order` e mais recentes.
   * O parâmetro `onlyActive` filtra apenas os visíveis (usado no site).
   */
  findMany(onlyActive = false) {
    return prisma.portfolio.findMany({
      where: onlyActive ? { active: true } : undefined,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
  },

  /** Busca um trabalho pelo id. */
  findById(id: string) {
    return prisma.portfolio.findUnique({ where: { id } });
  },

  /** Atualiza um trabalho. */
  update(id: string, data: Prisma.PortfolioUpdateInput) {
    return prisma.portfolio.update({ where: { id }, data });
  },

  /** Remove um trabalho. */
  delete(id: string) {
    return prisma.portfolio.delete({ where: { id } });
  },
};
