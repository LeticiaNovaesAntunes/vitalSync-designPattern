import { AppError } from '../../shared/errors/AppError'
import { saveHealthRecordSchema, getHealthHistorySchema } from '../dtos/HealthRecordDTO'
import { supabaseFetch } from '../../infra/database/supabase/client'

export class HealthRecordUseCase {
  async save(payload: unknown) {
    const data = saveHealthRecordSchema.parse(payload)

    const insertResult = await supabaseFetch('/health_records', {
      method: 'POST',
      body: JSON.stringify([
        {
          user_id: data.userId,
          glicemia: data.glicemia,
          pressao: data.pressao,
          altura: data.altura,
          peso: data.peso,
          imc: data.imc,
        },
      ]),
    })

    if (insertResult.error) {
      throw new AppError(insertResult.error.message, 500)
    }

    return { data: insertResult.data }
  }

  async getHistory(payload: unknown) {
    const data = getHealthHistorySchema.parse(payload)

    const historyResult = await supabaseFetch(`/health_records?user_id=eq.${encodeURIComponent(data.userId)}&order=created_at.desc`)

    if (historyResult.error) {
      throw new AppError(historyResult.error.message, 500)
    }

    return { data: historyResult.data }
  }
}
