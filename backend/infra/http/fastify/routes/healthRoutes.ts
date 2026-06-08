import { FastifyInstance } from 'fastify'
import { HealthRecordController } from '../../../../app/controllers/HealthRecordController'
import { ensureAuthenticated } from '../middlewares/ensureAuthenticated'

export async function healthRoutes(app: FastifyInstance) {
  const controller = new HealthRecordController()

  const createSchema = {
    preHandler: ensureAuthenticated,
    schema: {
      tags: ['Health'],
      security: [{ bearerAuth: [] }],

      body: {
        type: 'object',
        properties: {
          glicemia: { type: 'string' },
          pressao: { type: 'string' },
        },
      },
    },
  }

  const historySchema = {
    preHandler: ensureAuthenticated,
    schema: {
      tags: ['Health'],
      security: [{ bearerAuth: [] }],
    },
  }

  app.post('/api/health-records', createSchema, controller.create.bind(controller))
  app.get('/api/health-records', historySchema, controller.history.bind(controller))
}
