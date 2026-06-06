export class AuthResponseMapper {
  static toSignUpResponse(data: { userId: string; email: string }) {
    return {
      userId: data.userId,
      email: data.email,
      message: 'Usuário criado com sucesso. Confirme seu e-mail se solicitado.',
    }
  }

  static toSignInResponse(data: {
    access_token?: string
    refresh_token?: string
    expires_in?: number
    token_type?: string
    user?: unknown
  }) {
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
      tokenType: data.token_type,
      user: data.user,
    }
  }
}
