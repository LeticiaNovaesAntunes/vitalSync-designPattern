import { inject, injectable } from 'tsyringe'
import { createMeasurementSchema } from '../dtos/MeasurementDTO'
import { MeasurementResponseMapper } from '../mappers/MeasurementResponseMapper'
import { TOKENS } from '../../infra/config/container'
import { IMeasurementRepository } from '../../domain/repositories/IMeasurementRepository'
import { Measurement } from '../../domain/entities/Measurement'

@injectable()
export class CreateMeasurementUseCase {
  constructor(
    @inject(TOKENS.MeasurementRepository)
    private readonly measurementRepository: IMeasurementRepository,
  ) {}

  async execute(userId: string, payload: unknown) {
    const data = createMeasurementSchema.parse(payload)

    const created = await this.measurementRepository.create(
      new Measurement({
        userId,
        type: data.type,
        value: data.value,
        value2: data.value2 ?? null,
        context: data.context ?? null,
      }),
    )

    return { data: MeasurementResponseMapper.toView(created) }
  }
}
