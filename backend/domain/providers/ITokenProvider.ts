export interface TokenPayload {
  sub: string
}

export interface ITokenProvider {
  sign(payload: TokenPayload): { token: string; expiresIn: string }
  verify(token: string): TokenPayload
}
