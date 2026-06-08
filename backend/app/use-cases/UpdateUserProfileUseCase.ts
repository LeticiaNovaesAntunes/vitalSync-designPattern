import { inject, injectable } from 'tsyringe'
import { AppError } from '../../shared/errors/AppError'
import { updateUserSchema } from '../dtos/UpdateUserDTO'
import { UserResponseMapper } from '../mappers/UserResponseMapper'
import { TOKENS } from '../../infra/config/container'
import { IUserRepository } from '../../domain/repositories/IUserRepository'
import { IHashProvider } from '../../domain/providers/IHashProvider'
import { User } from '../../domain/entities/User'

@injectable()
export class UpdateUserProfileUseCase {
  constructor(
    @inject(TOKENS.UserRepository) private readonly userRepository: IUserRepository,
    @inject(TOKENS.HashProvider) private readonly hashProvider: IHashProvider,
  ) {}

  async execute(userId: string, payload: unknown) {
    const data = updateUserSchema.parse(payload)

    const current = await this.userRepository.findById(userId)
    if (!current) {
      throw new AppError('Usuário não encontrado.', 404)
    }

    if (data.email && data.email !== current.email) {
      const owner = await this.userRepository.findByEmail(data.email)
      if (owner && owner.id !== userId) {
        throw new AppError('Este e-mail já está em uso.', 409)
      }
    }

    const password = data.password
      ? await this.hashProvider.hash(data.password)
      : current.password

    const updated = await this.userRepository.save(
      new User(
        {
          name: data.name ?? current.name,
          email: data.email ?? current.email,
          password,
          phone: data.phone ?? current.phone,
          age: data.age ?? current.age,
          altura: data.altura ?? current.altura,
          peso: data.peso ?? current.peso,
          createdAt: current.createdAt,
        },
        userId,
      ),
    )

    return UserResponseMapper.toProfileResponse(updated)
  }
}
