import { z } from 'zod';

export const enderecoSchema = z.object({
  cidade: z.string().trim().min(1).max(100),
  bairro: z.string().trim().min(1).max(100),
  rua: z.string().trim().min(1).max(160),
  numero: z.string().trim().min(1).max(20),
}).strict();

export type Endereco = z.infer<typeof enderecoSchema>;

export const createUserSchema = z.object({
  body: z.object({
    endereco: enderecoSchema.optional(),
    nome: z.string()
      .min(1, { message: 'O nome é obrigatório.' })
      .min(3, { message: 'O nome deve ter no mínimo 3 caracteres.' }),

    email: z.string()
      .min(1, { message: 'O email é obrigatório.' })
      .email({ message: 'Formato de email inválido.' }),

    senha: z.string()
      .min(1, { message: 'A senha é obrigatória.' })
      .min(6, { message: 'A senha deve ter no mínimo 6 caracteres.' }),
  }),
});
export const cadastroRestauranteSchema = createUserSchema.shape.body.omit({ endereco: true }).extend({
  nome: z.string().trim().min(3, 'Informe o nome do responsável.'),
  restaurante: z.object({
    nome: z.string().trim().min(1, 'Informe o nome do restaurante.'),
    cnpj: z.string().trim().regex(/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/, 'Informe os 14 dígitos do CNPJ.'),
    endereco: z.string().trim().min(1, 'Informe o endereço do restaurante.'),
    descricao: z.string().trim().min(1, 'Descreva seu restaurante.'),
  }).strict(),
}).strict();
