import { z } from 'zod'

export const createMedicationSchema = z.object({
  name: z.string().min(1, 'Nome do medicamento é obrigatório'),
  dosage: z.string().optional(),
  times: z.string().optional(),
})

export type CreateMedicationDTO = z.infer<typeof createMedicationSchema>
