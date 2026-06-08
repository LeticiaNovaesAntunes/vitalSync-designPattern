import { FastifyReply, FastifyRequest } from 'fastify'
import { container } from '../../../config/container'
import { TOKENS } from '../../../config/container'
import { ITokenProvider } from '../../../../domain/providers/ITokenProvider'
import { AppError } from '../../../../shared/errors/AppError'

export async function ensureAuthenticated(request: FastifyRequest, _reply: FastifyReply) {
  const authHeader = request.headers.authorization
  if (!authHeader) {
    throw new AppError('Token de autenticação ausente.', 401)
  }

  const [scheme, token] = authHeader.split(' ')
  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Formato de token inválido.', 401)
  }

  try {
    const tokenProvider = container.resolve<ITokenProvider>(TOKENS.TokenProvider)
    const payload = tokenProvider.verify(token)
    request.user = { sub: payload.sub }
  } catch {
    throw new AppError('Token inválido ou expirado.', 401)
  }
}
