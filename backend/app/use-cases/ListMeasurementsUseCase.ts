import { inject, injectable } from 'tsyringe'
import { MeasurementResponseMapper } from '../mappers/MeasurementResponseMapper'
import { TOKENS } from '../../infra/config/container'
import { IMeasurementRepository } from '../../domain/repositories/IMeasurementRepository'
import { MeasurementType } from '../../domain/entities/Measurement'
import { MEASUREMENT_TYPES } from '../dtos/MeasurementDTO'

@injectable()
export class ListMeasurementsUseCase {
  constructor(
    @inject(TOKENS.MeasurementRepository)
    private readonly measurementRepository: IMeasurementRepository,
  ) {}

  async execute(userId: string, type?: string) {
    const validType =
      type && (MEASUREMENT_TYPES as readonly string[]).includes(type)
        ? (type as MeasurementType)
        : undefined
    const items = await this.measurementRepository.findByUser(userId, validType)
    return MeasurementResponseMapper.toList(items)
  }
}
