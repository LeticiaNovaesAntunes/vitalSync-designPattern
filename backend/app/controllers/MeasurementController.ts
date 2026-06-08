import { FastifyReply, FastifyRequest } from 'fastify'
import { container } from '../../infra/config/container'
import { CreateMeasurementUseCase } from '../use-cases/CreateMeasurementUseCase'
import { ListMeasurementsUseCase } from '../use-cases/ListMeasurementsUseCase'
import { GetHealthSummaryUseCase } from '../use-cases/GetHealthSummaryUseCase'

export class MeasurementController {
  async create(request: FastifyRequest, reply: FastifyReply) {
    const useCase = container.resolve(CreateMeasurementUseCase)
    const result = await useCase.execute(request.user.sub, request.body)
    return reply.status(201).send(result)
  }

  async list(request: FastifyRequest, reply: FastifyReply) {
    const useCase = container.resolve(ListMeasurementsUseCase)
    const type = (request.query as { type?: string }).type
    const result = await useCase.execute(request.user.sub, type)
    return reply.send(result)
  }

  async summary(request: FastifyRequest, reply: FastifyReply) {
    const useCase = container.resolve(GetHealthSummaryUseCase)
    const result = await useCase.execute(request.user.sub)
    return reply.send(result)
  }
}
