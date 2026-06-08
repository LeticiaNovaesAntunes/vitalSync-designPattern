import { FastifyReply, FastifyRequest } from 'fastify'
import { container } from '../../infra/config/container'
import { GetUserProfileUseCase } from '../use-cases/GetUserProfileUseCase'
import { UpdateUserProfileUseCase } from '../use-cases/UpdateUserProfileUseCase'

export class UserController {
  async me(request: FastifyRequest, reply: FastifyReply) {
    const useCase = container.resolve(GetUserProfileUseCase)
    const result = await useCase.execute(request.user.sub)
    return reply.send(result)
  }

  async update(request: FastifyRequest, reply: FastifyReply) {
    const useCase = container.resolve(UpdateUserProfileUseCase)
    const result = await useCase.execute(request.user.sub, request.body)
    return reply.send(result)
  }
}
