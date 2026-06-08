import { FastifyReply, FastifyRequest } from 'fastify'
import { container } from '../../infra/config/container'
import { CreateHealthRecordUseCase } from '../use-cases/CreateHealthRecordUseCase'
import { FindHealthHistoryUseCase } from '../use-cases/FindHealthHistoryUseCase'

export class HealthRecordController {
  async create(request: FastifyRequest, reply: FastifyReply) {
    const useCase = container.resolve(CreateHealthRecordUseCase)
    const result = await useCase.execute(request.user.sub, request.body)
    return reply.status(201).send(result)
  }

  async history(request: FastifyRequest, reply: FastifyReply) {
    const useCase = container.resolve(FindHealthHistoryUseCase)
    const result = await useCase.execute(request.user.sub)
    return reply.send(result)
  }
}
