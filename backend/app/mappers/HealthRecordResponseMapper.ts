export class HealthRecordResponseMapper {
  static toCreateHistoryResponse(data: unknown) {
    return {
      data,
      message: 'Registro de saúde salvo com sucesso.',
    }
  }

  static toHistoryResponse(data: unknown) {
    return {
      data,
    }
  }
}
