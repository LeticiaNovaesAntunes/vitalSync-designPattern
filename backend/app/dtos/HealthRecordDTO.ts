import { z } from 'zod'

export const saveHealthRecordSchema = z
  .object({
    glicemia: z.string().min(1).optional(),
    pressao: z.string().min(1).optional(),
  })
  .refine((data) => Boolean(data.glicemia) || Boolean(data.pressao), {
    message: 'Informe ao menos glicemia ou pressão.',
  })

export type SaveHealthRecordDTO = z.infer<typeof saveHealthRecordSchema>
