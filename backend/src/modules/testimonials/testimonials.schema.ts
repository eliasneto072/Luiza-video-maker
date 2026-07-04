import { z } from 'zod';

/**
 * Schemas de validação do módulo de depoimentos.
 */

/** Criação de um depoimento. */
export const createTestimonialSchema = z.object({
  author: z
    .string({ required_error: 'O autor é obrigatório.' })
    .trim()
    .min(2, 'Informe o nome de quem depôs.')
    .max(120, 'Nome muito longo.'),
  role: z.string().trim().max(80).optional().or(z.literal('')),
  content: z
    .string({ required_error: 'O depoimento é obrigatório.' })
    .trim()
    .min(5, 'O depoimento é muito curto.')
    .max(600, 'Depoimento muito longo.'),
  order: z.coerce.number().int().min(0).optional(),
  active: z.coerce.boolean().optional(),
});

export type CreateTestimonialInput = z.infer<typeof createTestimonialSchema>;

/** Atualização de um depoimento (campos opcionais). */
export const updateTestimonialSchema = z.object({
  author: z.string().trim().min(2).max(120).optional(),
  role: z.string().trim().max(80).optional().or(z.literal('')),
  content: z.string().trim().min(5).max(600).optional(),
  order: z.coerce.number().int().min(0).optional(),
  active: z.coerce.boolean().optional(),
});

export type UpdateTestimonialInput = z.infer<typeof updateTestimonialSchema>;
