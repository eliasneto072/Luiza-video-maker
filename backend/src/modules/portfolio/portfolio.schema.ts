import { z } from 'zod';

/**
 * Schemas de validação do módulo de portfólio (trabalhos em destaque).
 */

/** Criação de um trabalho. */
export const createPortfolioSchema = z.object({
  title: z
    .string({ required_error: 'O título é obrigatório.' })
    .trim()
    .min(2, 'Informe um título válido.')
    .max(150, 'Título muito longo.'),
  category: z
    .string({ required_error: 'A categoria é obrigatória.' })
    .trim()
    .min(2, 'Informe a categoria.')
    .max(60, 'Categoria muito longa.'),
  videoUrl: z
    .string()
    .trim()
    .url('Informe um link válido.')
    .max(500)
    .optional()
    .or(z.literal('')),
  order: z.coerce.number().int().min(0).optional(),
  active: z.coerce.boolean().optional(),
});

export type CreatePortfolioInput = z.infer<typeof createPortfolioSchema>;

/** Atualização de um trabalho (todos os campos opcionais). */
export const updatePortfolioSchema = z.object({
  title: z.string().trim().min(2).max(150).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  videoUrl: z.string().trim().url().max(500).optional().or(z.literal('')),
  order: z.coerce.number().int().min(0).optional(),
  active: z.coerce.boolean().optional(),
});

export type UpdatePortfolioInput = z.infer<typeof updatePortfolioSchema>;
