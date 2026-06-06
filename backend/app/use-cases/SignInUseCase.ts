import { AppError } from '../../shared/errors/AppError'
import { loginUserSchema } from '../dtos/LoginUserDTO'
import { signInWithEmailAndPassword } from '../../infra/database/supabase/auth'
import { AuthResponseMapper } from '../mappers/AuthResponseMapper'

export class SignInUseCase {
  async execute(payload: unknown) {
    const data = loginUserSchema.parse(payload)

    const authResult = await signInWithEmailAndPassword(data.email, data.password)
    if (authResult.error) {
      throw new AppError(authResult.error.message, 401)
    }

    return AuthResponseMapper.toSignInResponse(authResult)
  }
}
