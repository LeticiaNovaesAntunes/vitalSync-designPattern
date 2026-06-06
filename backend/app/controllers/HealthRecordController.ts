import { HealthRecordUseCase } from 'app/use-cases/HealthRecordUseCase'
import { FastifyReply, FastifyRequest } from 'fastify'

export class HealthRecordController {
  private healthRecordUseCase = new HealthRecordUseCase()

  async saveRecord(request: FastifyRequest, reply: FastifyReply) {
    const result = await this.healthRecordUseCase.save(request.body)
    return reply.status(201).send(result)
  }

  async getHistory(request: FastifyRequest, reply: FastifyReply) {
    const userId = (request.query as { userId?: string }).userId
    const result = await this.healthRecordUseCase.getHistory({ userId })
    return reply.send(result)
  }
}
