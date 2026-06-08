import { inject, injectable } from 'tsyringe'
import { AppError } from '../../shared/errors/AppError'
import { loginUserSchema } from '../dtos/LoginUserDTO'
import { AuthResponseMapper } from '../mappers/AuthResponseMapper'
import { TOKENS } from '../../infra/config/container'
import { IUserRepository } from '../../domain/repositories/IUserRepository'
import { IHashProvider } from '../../domain/providers/IHashProvider'
import { ITokenProvider } from '../../domain/providers/ITokenProvider'

@injectable()
export class SignInUseCase {
  constructor(
    @inject(TOKENS.UserRepository) private readonly userRepository: IUserRepository,
    @inject(TOKENS.HashProvider) private readonly hashProvider: IHashProvider,
    @inject(TOKENS.TokenProvider) private readonly tokenProvider: ITokenProvider,
  ) {}

  async execute(payload: unknown) {
    const data = loginUserSchema.parse(payload)

    const user = await this.userRepository.findByEmail(data.email)
    if (!user) {
      throw new AppError('E-mail ou senha inválidos.', 401)
    }

    const passwordMatches = await this.hashProvider.compare(data.password, user.password)
    if (!passwordMatches) {
      throw new AppError('E-mail ou senha inválidos.', 401)
    }

    const { token, expiresIn } = this.tokenProvider.sign({ sub: user.id })

    return AuthResponseMapper.toSignInResponse({
      accessToken: token,
      expiresIn,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        age: user.age,
      },
    })
  }
}
