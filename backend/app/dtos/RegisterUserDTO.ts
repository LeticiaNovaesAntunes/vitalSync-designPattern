import { z } from 'zod'

export const registerUserSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha precisa ter pelo menos 6 caracteres'),
  phone: z.string().min(1, 'Telefone é obrigatório'),
  age: z.coerce.number().int().positive('Idade precisa ser um número positivo'),
})

export type RegisterUserDTO = z.infer<typeof registerUserSchema>
