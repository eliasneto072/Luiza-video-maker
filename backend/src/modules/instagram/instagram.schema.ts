import { z } from 'zod';

/**
 * Schemas de validação do módulo de posts do Instagram.
 *
 * Cada post é um destaque selecionado pela Luiza: o link do post no
 * Instagram, uma legenda curta opcional e uma imagem de capa. A capa é
 * enviada como arquivo (não validada aqui, e sim no controller/serviço).
 */

/** Criação de um post. */
export const createInstagramPostSchema = z.object({
  postUrl: z
    .string({ required_error: 'O link do post é obrigatório.' })
    .trim()
    .url('Informe um link válido do Instagram.')
    .max(500),
  caption: z.string().trim().max(150).optional().or(z.literal('')),
  likes: z.string().trim().max(20).optional().or(z.literal('')),
  order: z.coerce.number().int().min(0).optional(),
  active: z.coerce.boolean().optional(),
});

export type CreateInstagramPostInput = z.infer<typeof createInstagramPostSchema>;

/** Atualização de um post (todos os campos opcionais). */
export const updateInstagramPostSchema = z.object({
  postUrl: z.string().trim().url().max(500).optional(),
  caption: z.string().trim().max(150).optional().or(z.literal('')),
  likes: z.string().trim().max(20).optional().or(z.literal('')),
  order: z.coerce.number().int().min(0).optional(),
  active: z.coerce.boolean().optional(),
});

export type UpdateInstagramPostInput = z.infer<typeof updateInstagramPostSchema>;
