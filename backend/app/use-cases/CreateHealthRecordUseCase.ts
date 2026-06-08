import { inject, injectable } from 'tsyringe'
import { saveHealthRecordSchema } from '../dtos/HealthRecordDTO'
import { HealthRecordResponseMapper } from '../mappers/HealthRecordResponseMapper'
import { TOKENS } from '../../infra/config/container'
import { IHealthRecordRepository } from '../../domain/repositories/IHealthRecordRepository'
import { IUserRepository } from '../../domain/repositories/IUserRepository'
import { HealthRecord } from '../../domain/entities/HealthRecord'
import { AppError } from '../../shared/errors/AppError'

@injectable()
export class CreateHealthRecordUseCase {
  constructor(
    @inject(TOKENS.HealthRecordRepository)
    private readonly healthRecordRepository: IHealthRecordRepository,
    @inject(TOKENS.UserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(userId: string, payload: unknown) {
    const data = saveHealthRecordSchema.parse(payload)

    const user = await this.userRepository.findById(userId)
    if (!user) {
      throw new AppError('Usuário não encontrado.', 404)
    }

    const record = await this.healthRecordRepository.create(
      new HealthRecord({
        userId,
        glicemia: data.glicemia ?? '',
        pressao: data.pressao ?? '',
        altura: user.altura,
        peso: user.peso,
        imc: user.imc,
      }),
    )

    return HealthRecordResponseMapper.toCreateHistoryResponse(record)
  }
}
