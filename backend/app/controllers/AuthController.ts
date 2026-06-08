import { FastifyReply, FastifyRequest } from 'fastify'
import { container } from '../../infra/config/container'
import { SignUpUseCase } from '../use-cases/SignUpUseCase'
import { SignInUseCase } from '../use-cases/SignInUseCase'
import { ResetPasswordUseCase } from '../use-cases/ResetPasswordUseCase'

export class AuthController {
  async register(request: FastifyRequest, reply: FastifyReply) {
    const signUpUseCase = container.resolve(SignUpUseCase)
    const result = await signUpUseCase.execute(request.body)
    return reply.status(201).send(result)
  }

  async login(request: FastifyRequest, reply: FastifyReply) {
    const signInUseCase = container.resolve(SignInUseCase)
    const result = await signInUseCase.execute(request.body)
    return reply.send(result)
  }

  async resetPassword(request: FastifyRequest, reply: FastifyReply) {
    const resetPasswordUseCase = container.resolve(ResetPasswordUseCase)
    const result = await resetPasswordUseCase.execute(request.body)
    return reply.send(result)
  }
}
