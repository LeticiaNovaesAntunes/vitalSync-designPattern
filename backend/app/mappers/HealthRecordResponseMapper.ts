import { HealthRecord } from '../../domain/entities/HealthRecord'

interface HealthRecordView {
  id: string
  userId: string
  glicemia: string
  pressao: string
  altura: number | null
  peso: number | null
  imc: number | null
  createdAt?: Date
}

export class HealthRecordResponseMapper {
  private static toView(record: HealthRecord): HealthRecordView {
    return {
      id: record.id,
      userId: record.userId,
      glicemia: record.glicemia,
      pressao: record.pressao,
      altura: record.altura,
      peso: record.peso,
      imc: record.imc,
      createdAt: record.createdAt,
    }
  }

  static toCreateHistoryResponse(record: HealthRecord) {
    return {
      data: HealthRecordResponseMapper.toView(record),
      message: 'Registro de saúde salvo com sucesso.',
    }
  }

  static toHistoryResponse(records: HealthRecord[]) {
    return {
      data: records.map((record) => HealthRecordResponseMapper.toView(record)),
    }
  }
}
