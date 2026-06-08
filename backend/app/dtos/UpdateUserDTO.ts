import { z } from 'zod'

export const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email('E-mail inválido').optional(),
  phone: z.string().min(1).optional(),
  age: z.coerce.number().int().positive().optional(),
  altura: z.coerce.number().positive('Altura inválida').optional(),
  peso: z.coerce.number().positive('Peso inválido').optional(),
  password: z.string().min(6, 'Senha precisa ter pelo menos 6 caracteres').optional(),
})

export type UpdateUserDTO = z.infer<typeof updateUserSchema>
