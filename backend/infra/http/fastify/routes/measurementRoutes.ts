import { FastifyInstance } from 'fastify'
import { MeasurementController } from '../../../../app/controllers/MeasurementController'
import { ensureAuthenticated } from '../middlewares/ensureAuthenticated'

export async function measurementRoutes(app: FastifyInstance) {
  const controller = new MeasurementController()
  const auth = { preHandler: ensureAuthenticated, schema: { tags: ['Measurements'], security: [{ bearerAuth: [] }] } }

  const createSchema = {
    preHandler: ensureAuthenticated,
    schema: {
      tags: ['Measurements'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['type', 'value'],
        properties: {
          type: { type: 'string', enum: ['WEIGHT', 'GLUCOSE', 'BLOOD_PRESSURE', 'SLEEP', 'WATER', 'ACTIVITY'] },
          value: { type: 'number' },
          value2: { type: 'number' },
          context: { type: 'string' },
        },
      },
    },
  }

  app.post('/api/measurements', createSchema, controller.create.bind(controller))
  app.get('/api/measurements', auth, controller.list.bind(controller))
  app.get('/api/summary', auth, controller.summary.bind(controller))
}
