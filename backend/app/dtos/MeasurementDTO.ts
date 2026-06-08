import { z } from 'zod'

export const MEASUREMENT_TYPES = ['WEIGHT', 'GLUCOSE', 'BLOOD_PRESSURE', 'SLEEP', 'WATER', 'ACTIVITY'] as const

export const createMeasurementSchema = z
  .object({
    type: z.enum(MEASUREMENT_TYPES),
    value: z.coerce.number().positive('Valor inválido'),
    value2: z.coerce.number().positive().optional(),
    context: z.string().optional(),
  })
  .refine((d) => d.type !== 'BLOOD_PRESSURE' || d.value2 != null, {
    message: 'Pressão precisa de sistólica (value) e diastólica (value2).',
  })

export type CreateMeasurementDTO = z.infer<typeof createMeasurementSchema>
