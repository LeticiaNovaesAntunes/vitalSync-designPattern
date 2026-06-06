import { z } from 'zod'

export const loginUserSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha precisa ter pelo menos 6 caracteres'),
})

export type LoginUserDTO = z.infer<typeof loginUserSchema>
