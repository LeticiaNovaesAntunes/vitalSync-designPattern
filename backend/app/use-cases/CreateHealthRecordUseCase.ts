import { AppError } from '../../shared/errors/AppError'
import { saveHealthRecordSchema } from '../dtos/HealthRecordDTO'
import { supabaseFetch } from '../../infra/database/supabase/client'
import { HealthRecordResponseMapper } from '../mappers/HealthRecordResponseMapper'

export class CreateHealthRecordUseCase {
  async execute(payload: unknown) {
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

    return HealthRecordResponseMapper.toCreateHistoryResponse(insertResult.data)
  }
}
