import { AppError } from '../../shared/errors/AppError'
import { getHealthHistorySchema } from '../dtos/HealthRecordDTO'
import { supabaseFetch } from '../../infra/database/supabase/client'
import { HealthRecordResponseMapper } from '../mappers/HealthRecordResponseMapper'

export class FindHealthHistoryUseCase {
  async execute(payload: unknown) {
    const data = getHealthHistorySchema.parse(payload)

    const historyResult = await supabaseFetch(
      `/health_records?user_id=eq.${encodeURIComponent(data.userId)}&order=created_at.desc`,
    )

    if (historyResult.error) {
      throw new AppError(historyResult.error.message, 500)
    }

    return HealthRecordResponseMapper.toHistoryResponse(historyResult.data)
  }
}
