import { z } from 'zod'

const schema = z.object({
  NODE_ENV:           z.enum(['development', 'production', 'test']).default('development'),
  PORT:               z.coerce.number().default(3333),
  SUPABASE_URL:       z.string().url(),
  SUPABASE_ANON_KEY:  z.string().min(10),
  JWT_SECRET:         z.string().min(10),
})

export const env = schema.parse(process.env)
