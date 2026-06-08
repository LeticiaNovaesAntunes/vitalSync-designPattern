import { inject, injectable } from 'tsyringe'
import { AppError } from '../../shared/errors/AppError'
import { registerUserSchema } from '../dtos/RegisterUserDTO'
import { AuthResponseMapper } from '../mappers/AuthResponseMapper'
import { TOKENS } from '../../infra/config/container'
import { IUserRepository } from '../../domain/repositories/IUserRepository'
import { IHashProvider } from '../../domain/providers/IHashProvider'
import { User } from '../../domain/entities/User'

@injectable()
export class SignUpUseCase {
  constructor(
    @inject(TOKENS.UserRepository) private readonly userRepository: IUserRepository,
    @inject(TOKENS.HashProvider) private readonly hashProvider: IHashProvider,
  ) {}

  async execute(payload: unknown) {
    const data = registerUserSchema.parse(payload)

    const existing = await this.userRepository.findByEmail(data.email)
    if (existing) {
      throw new AppError('Este e-mail já está cadastrado.', 409)
    }

    const passwordHash = await this.hashProvider.hash(data.password)

    const user = await this.userRepository.create(
      new User({
        name: data.name,
        email: data.email,
        password: passwordHash,
        phone: data.phone,
        age: data.age,
      }),
    )

    return AuthResponseMapper.toSignUpResponse({ userId: user.id, email: user.email })
  }
}
