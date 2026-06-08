import { z } from 'zod'

export const resetPasswordSchema = z.object({
  email: z.string().email('E-mail inválido'),
  newPassword: z.string().min(6, 'Senha precisa ter pelo menos 6 caracteres'),
})

export type ResetPasswordDTO = z.infer<typeof resetPasswordSchema>
