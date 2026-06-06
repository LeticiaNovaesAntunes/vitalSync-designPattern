import { AuthUseCase } from 'app/use-cases/AuthUseCase'
import { FastifyReply, FastifyRequest } from 'fastify'

export class AuthController {
  private authUseCase = new AuthUseCase()

  async register(request: FastifyRequest, reply: FastifyReply) {
    const result = await this.authUseCase.register(request.body)
    return reply.status(201).send(result)
  }

  async login(request: FastifyRequest, reply: FastifyReply) {
    const result = await this.authUseCase.login(request.body)
    return reply.send(result)
  }
}
