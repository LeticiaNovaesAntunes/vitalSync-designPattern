import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { CreateHealthRecordUseCase } from '../../../../app/use-cases/CreateHealthRecordUseCase'
import { FindHealthHistoryUseCase } from '../../../../app/use-cases/FindHealthHistoryUseCase'

export async function healthRoutes(app: FastifyInstance) {
  const createHealthRecordUseCase = new CreateHealthRecordUseCase()
  const findHealthHistoryUseCase = new FindHealthHistoryUseCase()

  const createSchema = {
    schema: {
      tags: ['Health'],
      body: {
        type: 'object',
        required: ['userId', 'glicemia', 'pressao'],
        properties: {
          userId: { type: 'string' },
          glicemia: { type: 'string' },
          pressao: { type: 'string' },
          altura: { type: 'string' },
          peso: { type: 'string' },
          imc: { type: 'string' },
        },
      },
      response: {
        201: { type: 'object', properties: { data: { type: 'array' }, message: { type: 'string' } } },
      },
    },
  }

  const getSchema = {
    schema: {
      tags: ['Health'],
      querystring: {
        type: 'object',
        required: ['userId'],
        properties: {
          userId: { type: 'string' },
        },
      },
      response: { 200: { type: 'object', properties: { data: { type: 'array' } } } },
    },
  }

  app.post('/api/health-records', createSchema, async (request: FastifyRequest, reply: FastifyReply) => {
    const result = await createHealthRecordUseCase.execute(request.body)
    return reply.status(201).send(result)
  })

  app.get('/api/health-records', getSchema, async (request: FastifyRequest, reply: FastifyReply) => {
    const result = await findHealthHistoryUseCase.execute(request.query)
    return reply.send(result)
  })
}
