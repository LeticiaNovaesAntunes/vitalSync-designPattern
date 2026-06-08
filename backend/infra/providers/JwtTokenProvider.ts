import { injectable } from 'tsyringe'
import jwt from 'jsonwebtoken'
import { ITokenProvider, TokenPayload } from '../../domain/providers/ITokenProvider'
import { env } from '../config/env'

@injectable()
export class JwtTokenProvider implements ITokenProvider {
  sign(payload: TokenPayload): { token: string; expiresIn: string } {
    const token = jwt.sign({ sub: payload.sub }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    })
    return { token, expiresIn: env.JWT_EXPIRES_IN }
  }

  verify(token: string): TokenPayload {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { sub: string }
    return { sub: decoded.sub }
  }
}
