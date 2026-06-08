import { inject, injectable } from 'tsyringe'
import { HealthRecordResponseMapper } from '../mappers/HealthRecordResponseMapper'
import { TOKENS } from '../../infra/config/container'
import { IHealthRecordRepository } from '../../domain/repositories/IHealthRecordRepository'

@injectable()
export class FindHealthHistoryUseCase {
  constructor(
    @inject(TOKENS.HealthRecordRepository)
    private readonly healthRecordRepository: IHealthRecordRepository,
  ) {}

  async execute(userId: string) {
    const records = await this.healthRecordRepository.findManyByUserId(userId)
    return HealthRecordResponseMapper.toHistoryResponse(records)
  }
}
