import { registerUserSchema, RegisterUserDTO } from '../dtos/RegisterUserDTO'
import { loginUserSchema, LoginUserDTO } from '../dtos/LoginUserDTO'
import { supabaseFetch } from '../../infra/database/supabase/client'
import { signUpWithEmailAndPassword, signInWithEmailAndPassword } from '../../infra/database/supabase/auth'
import { AppError } from '@shared/errors/AppError'

export class AuthUseCase {
  async register(payload: unknown) {
    const data = registerUserSchema.parse(payload)

    const existingUser = await supabaseFetch<Array<{ id: string }>>(
      `/users?select=id&email=eq.${encodeURIComponent(data.email)}`,
    )

    if (existingUser.error) {
      throw new AppError(existingUser.error.message, 502)
    }

    if (existingUser.data && existingUser.data.length > 0) {
      throw new AppError('Este e-mail já está cadastrado.', 409)
    }

    const authResult = await signUpWithEmailAndPassword(data.email, data.password)

    if (authResult.error) {
      throw new AppError(authResult.error.message, 400)
    }

    const userId = authResult.user?.id
    if (!userId) {
      throw new AppError('Não foi possível criar o usuário.', 500)
    }

    const insertResult = await supabaseFetch('/users?on_conflict=id', {
      method: 'POST',
      body: JSON.stringify([
        {
          id: userId,
          name: data.name,
          email: data.email,
          phone: data.phone,
          age: data.age,
        },
      ]),
    })

    if (insertResult.error) {
      throw new AppError(insertResult.error.message, 500)
    }

    return {
      userId,
      email: data.email,
      message: 'Usuário criado com sucesso. Confirme seu e-mail se solicitado.',
    }
  }

  async login(payload: unknown) {
    const data = loginUserSchema.parse(payload)
    const authResult = await signInWithEmailAndPassword(data.email, data.password)

    if (authResult.error) {
      throw new AppError(authResult.error.message, 401)
    }

    return {
      accessToken: authResult.access_token,
      refreshToken: authResult.refresh_token,
      expiresIn: authResult.expires_in,
      tokenType: authResult.token_type,
      user: authResult.user,
    }
  }
}
