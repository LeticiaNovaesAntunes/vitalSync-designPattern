import { FastifyReply, FastifyRequest } from 'fastify'
import { container } from '../../infra/config/container'
import {
  CreateMedicationUseCase,
  ListMedicationsUseCase,
  TakeMedicationUseCase,
  DeleteMedicationUseCase,
} from '../use-cases/MedicationUseCases'

export class MedicationController {
  async create(request: FastifyRequest, reply: FastifyReply) {
    const useCase = container.resolve(CreateMedicationUseCase)
    const result = await useCase.execute(request.user.sub, request.body)
    return reply.status(201).send(result)
  }

  async list(request: FastifyRequest, reply: FastifyReply) {
    const useCase = container.resolve(ListMedicationsUseCase)
    const result = await useCase.execute(request.user.sub)
    return reply.send(result)
  }

  async take(request: FastifyRequest, reply: FastifyReply) {
    const useCase = container.resolve(TakeMedicationUseCase)
    const { id } = request.params as { id: string }
    const result = await useCase.execute(request.user.sub, id)
    return reply.send(result)
  }

  async remove(request: FastifyRequest, reply: FastifyReply) {
    const useCase = container.resolve(DeleteMedicationUseCase)
    const { id } = request.params as { id: string }
    const result = await useCase.execute(request.user.sub, id)
    return reply.send(result)
  }
}
