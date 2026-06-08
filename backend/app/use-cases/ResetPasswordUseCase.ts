import { inject, injectable } from 'tsyringe'
import { AppError } from '../../shared/errors/AppError'
import { resetPasswordSchema } from '../dtos/ResetPasswordDTO'
import { TOKENS } from '../../infra/config/container'
import { IUserRepository } from '../../domain/repositories/IUserRepository'
import { IHashProvider } from '../../domain/providers/IHashProvider'
import { User } from '../../domain/entities/User'

@injectable()
export class ResetPasswordUseCase {
  constructor(
    @inject(TOKENS.UserRepository) private readonly userRepository: IUserRepository,
    @inject(TOKENS.HashProvider) private readonly hashProvider: IHashProvider,
  ) {}

  async execute(payload: unknown) {
    const data = resetPasswordSchema.parse(payload)

    const user = await this.userRepository.findByEmail(data.email)
    if (!user) {
      throw new AppError('E-mail não encontrado.', 404)
    }

    const passwordHash = await this.hashProvider.hash(data.newPassword)

    await this.userRepository.save(
      new User(
        {
          name: user.name,
          email: user.email,
          password: passwordHash,
          phone: user.phone,
          age: user.age,
          altura: user.altura,
          peso: user.peso,
          createdAt: user.createdAt,
        },
        user.id,
      ),
    )

    return { message: 'Senha redefinida com sucesso. Faça login com a nova senha.' }
  }
}
