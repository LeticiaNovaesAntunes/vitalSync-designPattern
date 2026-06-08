import { inject, injectable } from 'tsyringe'
import { AppError } from '../../shared/errors/AppError'
import { UserResponseMapper } from '../mappers/UserResponseMapper'
import { TOKENS } from '../../infra/config/container'
import { IUserRepository } from '../../domain/repositories/IUserRepository'

@injectable()
export class GetUserProfileUseCase {
  constructor(
    @inject(TOKENS.UserRepository) private readonly userRepository: IUserRepository,
  ) {}

  async execute(userId: string) {
    const user = await this.userRepository.findById(userId)
    if (!user) {
      throw new AppError('Usuário não encontrado.', 404)
    }
    return UserResponseMapper.toProfileResponse(user)
  }
}
