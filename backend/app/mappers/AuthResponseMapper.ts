export class AuthResponseMapper {
  static toSignUpResponse(data: { userId: string; email: string }) {
    return {
      userId: data.userId,
      email: data.email,
      message: 'Usuário criado com sucesso.',
    }
  }

  static toSignInResponse(data: {
    accessToken: string
    expiresIn: string
    user: {
      id: string
      name: string
      email: string
      phone: string
      age: number
    }
  }) {
    return {
      accessToken: data.accessToken,
      expiresIn: data.expiresIn,
      tokenType: 'Bearer',
      user: data.user,
    }
  }
}
