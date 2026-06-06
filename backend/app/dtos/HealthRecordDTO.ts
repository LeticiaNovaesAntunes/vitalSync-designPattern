import { z } from 'zod'

export const saveHealthRecordSchema = z.object({
  userId: z.string().uuid('userId inválido'),
  glicemia: z.string().min(1, 'Glicemia é obrigatória'),
  pressao: z.string().min(1, 'Pressão é obrigatória'),
  altura: z.string().optional(),
  peso: z.string().optional(),
  imc: z.string().optional(),
})

export const getHealthHistorySchema = z.object({
  userId: z.string().uuid('userId inválido'),
})

export type SaveHealthRecordDTO = z.infer<typeof saveHealthRecordSchema>
export type GetHealthHistoryDTO = z.infer<typeof getHealthHistorySchema>
