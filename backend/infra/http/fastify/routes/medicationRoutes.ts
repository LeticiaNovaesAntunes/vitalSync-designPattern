import { FastifyInstance } from 'fastify'
import { MedicationController } from '../../../../app/controllers/MedicationController'
import { ensureAuthenticated } from '../middlewares/ensureAuthenticated'

export async function medicationRoutes(app: FastifyInstance) {
  const controller = new MedicationController()
  const auth = { preHandler: ensureAuthenticated, schema: { tags: ['Medications'], security: [{ bearerAuth: [] }] } }

  const createSchema = {
    preHandler: ensureAuthenticated,
    schema: {
      tags: ['Medications'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          dosage: { type: 'string' },
          times: { type: 'string' },
        },
      },
    },
  }

  app.post('/api/medications', createSchema, controller.create.bind(controller))
  app.get('/api/medications', auth, controller.list.bind(controller))
  app.post('/api/medications/:id/take', auth, controller.take.bind(controller))
  app.delete('/api/medications/:id', auth, controller.remove.bind(controller))
}
